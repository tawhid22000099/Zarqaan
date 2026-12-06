import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession, getCustomerSession } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession(req);
    const customer = await getCustomerSession(req);
    const { id } = await params;

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
        customer: { select: { id: true, phone: true, fullName: true, address: true } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Customer can only view their own order
    if (!admin) {
      if (!customer || order.customerId !== customer.customerId) {
        return NextResponse.json({ error: "Unauthorized access to order" }, { status: 403 });
      }
    }

    return NextResponse.json({ order });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error loading order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession(req);
    const customer = await getCustomerSession(req);
    const { id } = await params;

    const order = await prisma.order.findFirst({
      where: { OR: [{ id }, { orderNumber: id }] },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const body = await req.json();
    const { action, customerFacingStatus, status, reason, note } = body;

    // ---------------- CASE 1: CUSTOMER CANCEL ORDER ----------------
    if (action === "CUSTOMER_CANCEL") {
      if (!customer || order.customerId !== customer.customerId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      // Check current state (Section 15.1 enforcement)
      const nonCancelableStatuses = ["READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "DELIVERED", "REJECTED", "CANCELED"];
      const isAlreadyReady =
        order.customerFacingStatus === "Your parcel is ready" ||
        order.customerFacingStatus === "Your parcel has been ready to delivery" ||
        order.customerFacingStatus === "Your parcel delivery successful" ||
        nonCancelableStatuses.includes(order.status);

      if (isAlreadyReady) {
        return NextResponse.json(
          {
            error:
              "অর্ডারটি ইতিমধ্যে প্রস্তুত বা প্রেরণ করা হয়েছে, তাই এটি আর সরাসরি বাতিল করা সম্ভব নয়। সহায়তার জন্য অনুগ্রহ করে হেল্প সেন্টার / WhatsApp এ যোগাযোগ করুন।",
          },
          { status: 400 }
        );
      }

      // Execute cancellation and stock restoration in atomic transaction
      const canceledOrder = await prisma.$transaction(async (tx) => {
        // Restore stock for all items
        for (const item of order.items) {
          if (item.variantId) {
            const v = await tx.productVariant.findUnique({ where: { id: item.variantId } });
            if (v) {
              await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stockQuantity: { increment: item.quantity } },
              });
              await tx.product.update({
                where: { id: v.productId },
                data: { availableStock: { increment: item.quantity } },
              });

              await tx.inventoryTransaction.create({
                data: {
                  productId: v.productId,
                  variantId: item.variantId,
                  orderId: order.id,
                  type: "ORDER_CANCELED",
                  quantityChange: item.quantity,
                  previousStock: v.stockQuantity,
                  newStock: v.stockQuantity + item.quantity,
                  unitCost: item.unitPurchaseCost,
                  recordedBy: `CUSTOMER_${customer.phone}`,
                  notes: `Stock restored due to customer order cancellation (${reason || "Customer initiated"})`,
                },
              });
            }
          } else if (item.productId) {
            const p = await tx.product.findUnique({ where: { id: item.productId } });
            if (p) {
              await tx.product.update({
                where: { id: item.productId },
                data: { availableStock: { increment: item.quantity } },
              });

              await tx.inventoryTransaction.create({
                data: {
                  productId: item.productId,
                  orderId: order.id,
                  type: "ORDER_CANCELED",
                  quantityChange: item.quantity,
                  previousStock: p.availableStock,
                  newStock: p.availableStock + item.quantity,
                  unitCost: item.unitPurchaseCost,
                  recordedBy: `CUSTOMER_${customer.phone}`,
                  notes: `Stock restored due to customer order cancellation`,
                },
              });
            }
          }
        }

        // Update order status
        const updated = await tx.order.update({
          where: { id: order.id },
          data: {
            status: "CANCELED",
            customerFacingStatus: "Order Canceled",
            cancellationReason: reason || "Canceled by customer",
            canceledAt: new Date(),
            canceledBy: "CUSTOMER",
          },
        });

        // Add to history
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: "CANCELED",
            customerFacingStatus: "Order Canceled",
            note: reason ? `Customer reason: ${reason}` : "Canceled by customer prior to parcel dispatch",
            changedBy: customer.phone,
          },
        });

        return updated;
      });

      await prisma.auditLog.create({
        data: {
          action: "ORDER_CANCELED",
          targetType: "ORDER",
          targetId: order.id,
          details: `Order ${order.orderNumber} canceled by customer. Inventory restored.`,
          performedBy: customer.phone,
        },
      });

      const fullCanceledOrder = await prisma.order.findUnique({
        where: { id: order.id },
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: "desc" } },
          customer: true,
        },
      });

      return NextResponse.json({
        success: true,
        order: fullCanceledOrder,
        message: "অর্ডারটি সফলভাবে বাতিল করা হয়েছে।",
      });
    }

    // ---------------- CASE 2: ADMIN STATUS UPDATE / REJECTION ----------------
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    // Admin Rejecting Order
    if (action === "ADMIN_REJECT" || status === "REJECTED") {
      if (order.status === "REJECTED" || order.status === "CANCELED") {
        return NextResponse.json({ error: "Order is already rejected or canceled" }, { status: 400 });
      }

      const rejectedOrder = await prisma.$transaction(async (tx) => {
        // Restore stock
        for (const item of order.items) {
          if (item.variantId) {
            const v = await tx.productVariant.findUnique({ where: { id: item.variantId } });
            if (v) {
              await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stockQuantity: { increment: item.quantity } },
              });
              await tx.product.update({
                where: { id: v.productId },
                data: { availableStock: { increment: item.quantity } },
              });

              await tx.inventoryTransaction.create({
                data: {
                  productId: v.productId,
                  variantId: item.variantId,
                  orderId: order.id,
                  type: "ORDER_REJECTED",
                  quantityChange: item.quantity,
                  previousStock: v.stockQuantity,
                  newStock: v.stockQuantity + item.quantity,
                  unitCost: item.unitPurchaseCost,
                  recordedBy: admin.username,
                  notes: `Stock restored: Order rejected by admin (${reason || "Unfulfillable"})`,
                },
              });
            }
          } else if (item.productId) {
            const p = await tx.product.findUnique({ where: { id: item.productId } });
            if (p) {
              await tx.product.update({
                where: { id: item.productId },
                data: { availableStock: { increment: item.quantity } },
              });

              await tx.inventoryTransaction.create({
                data: {
                  productId: item.productId,
                  orderId: order.id,
                  type: "ORDER_REJECTED",
                  quantityChange: item.quantity,
                  previousStock: p.availableStock,
                  newStock: p.availableStock + item.quantity,
                  unitCost: item.unitPurchaseCost,
                  recordedBy: admin.username,
                  notes: `Stock restored: Order rejected by admin`,
                },
              });
            }
          }
        }

        const updated = await tx.order.update({
          where: { id: order.id },
          data: {
            status: "REJECTED",
            customerFacingStatus: "Order Rejected",
            rejectionReason: reason || "Order rejected by administrator",
            canceledAt: new Date(),
            canceledBy: "ADMIN",
          },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: "REJECTED",
            customerFacingStatus: "Order Rejected",
            note: reason || "Rejected by administrator",
            changedBy: admin.username,
          },
        });

        return updated;
      });

      await prisma.auditLog.create({
        data: {
          action: "ORDER_REJECTED",
          targetType: "ORDER",
          targetId: order.id,
          details: `Order ${order.orderNumber} rejected by admin ${admin.username}. Reason: ${reason || "N/A"}. Stock restored.`,
          performedBy: admin.username,
        },
      });

      const fullRejectedOrder = await prisma.order.findUnique({
        where: { id: order.id },
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: "desc" } },
          customer: true,
        },
      });

      return NextResponse.json({ success: true, order: fullRejectedOrder });
    }

    // Admin Updating Customer-facing Status
    // Options specified in Section 7:
    // 1. "Your parcel is ready"
    // 2. "Your parcel has been ready to delivery"
    // 3. "Your parcel delivery successful"
    let mappedInternalStatus = order.status;
    let paymentStatus = order.paymentStatus;

    if (customerFacingStatus === "Your parcel is ready") {
      mappedInternalStatus = "READY_FOR_DISPATCH";
    } else if (customerFacingStatus === "Your parcel has been ready to delivery") {
      mappedInternalStatus = "OUT_FOR_DELIVERY";
    } else if (customerFacingStatus === "Your parcel delivery successful") {
      mappedInternalStatus = "DELIVERED";
      paymentStatus = "PAID";
    } else if (status) {
      mappedInternalStatus = status;
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          status: mappedInternalStatus,
          customerFacingStatus: customerFacingStatus || order.customerFacingStatus,
          paymentStatus,
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: mappedInternalStatus,
          customerFacingStatus: customerFacingStatus || order.customerFacingStatus,
          note: note || `Status updated to '${customerFacingStatus || mappedInternalStatus}' by admin`,
          changedBy: admin.username,
        },
      });

      return updated;
    });

    await prisma.auditLog.create({
      data: {
        action: "UPDATE_ORDER_STATUS",
        targetType: "ORDER",
        targetId: order.id,
        details: `Order ${order.orderNumber} status updated to '${customerFacingStatus || mappedInternalStatus}'`,
        performedBy: admin.username,
      },
    });

    const fullUpdatedOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
        customer: true,
      },
    });

    return NextResponse.json({ success: true, order: fullUpdatedOrder });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error updating order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
