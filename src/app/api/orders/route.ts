import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession, getCustomerSession } from "@/lib/auth";
import { normalizePhone, isValidBDPhone } from "@/lib/format";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    const customer = await getCustomerSession(req);

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");
    const search = searchParams.get("search") || "";
    const groupFilter = searchParams.get("groupId");

    // Customer can only view their own orders
    if (!admin) {
      if (!customer) {
        return NextResponse.json({ error: "Authentication required" }, { status: 401 });
      }

      const orders = await prisma.order.findMany({
        where: { customerId: customer.customerId },
        orderBy: { createdAt: "desc" },
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: "desc" } },
        },
      });

      return NextResponse.json({ orders });
    }

    // Admin view: with full search & filtering
    const where: Prisma.OrderWhereInput = {};

    if (statusFilter && statusFilter !== "ALL") {
      where.status = statusFilter;
    }

    if (groupFilter) {
      where.items = {
        some: { groupId: groupFilter },
      };
    }

    if (search.trim()) {
      const q = search.trim();
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        {
          items: {
            some: {
              productName: { contains: q, mode: "insensitive" },
            },
          },
        },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
        customer: { select: { id: true, phone: true, fullName: true } },
      },
    });

    return NextResponse.json({ orders });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching orders";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const customer = await getCustomerSession(req);
    if (!customer) {
      return NextResponse.json(
        { error: "অর্ডার সম্পন্ন করতে প্রথমে আপনার অ্যাকাউন্টে লগইন করুন।" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      fullName,
      phone,
      whatsappNumber,
      deliveryAddress,
      deliveryInstructions,
      deliveryZone, // "inside" | "outside"
      items, // array of { productId, variantId, quantity }
      cartId,
    } = body;

    // Validation (Section 13)
    if (!fullName || !fullName.trim()) {
      return NextResponse.json({ error: "আপনার পূর্ণ নাম প্রদান করুন" }, { status: 400 });
    }

    if (!phone || !phone.trim()) {
      return NextResponse.json({ error: "যোগাযোগের ফোন নম্বর প্রদান করুন" }, { status: 400 });
    }

    const cleanPhone = normalizePhone(phone);
    if (!isValidBDPhone(cleanPhone)) {
      return NextResponse.json({ error: "একটি সঠিক বাংলাদেশি মোবাইল নম্বর প্রদান করুন" }, { status: 400 });
    }

    if (!deliveryAddress || !deliveryAddress.trim()) {
      return NextResponse.json({ error: "সম্পূর্ণ ডেলিভারি ঠিকানা প্রদান করুন" }, { status: 400 });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "অর্ডারে কোনো পণ্য নির্বাচন করা হয়নি" }, { status: 400 });
    }

    // Load store settings for shipping charge calculation
    const storeSettings = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });
    let insideDhaka =
      storeSettings?.defaultShippingCharge !== undefined && storeSettings?.defaultShippingCharge !== null
        ? storeSettings.defaultShippingCharge
        : 80;
    let outsideDhaka = 120;
    let freeShippingThreshold =
      storeSettings?.freeShippingThreshold !== undefined && storeSettings?.freeShippingThreshold !== null
        ? storeSettings.freeShippingThreshold
        : 3000;

    if (storeSettings?.deliveryConfig) {
      try {
        const dCfg = JSON.parse(storeSettings.deliveryConfig);
        if (dCfg.insideDhakaFee !== undefined) insideDhaka = Number(dCfg.insideDhakaFee);
        if (dCfg.outsideDhakaFee !== undefined) outsideDhaka = Number(dCfg.outsideDhakaFee);
        if (dCfg.freeShippingThreshold !== undefined) freeShippingThreshold = Number(dCfg.freeShippingThreshold);
      } catch {
        // ignore
      }
    }

    const applicableShippingFee = deliveryZone === "outside" ? outsideDhaka : insideDhaka;

    // Process order in an atomic transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData = [];

      for (const item of items) {
        const qty = Math.max(1, parseInt(String(item.quantity || 1), 10));

        // Lock and verify product
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: {
            group: true,
            images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }], take: 1 },
            variants: item.variantId ? { where: { id: item.variantId } } : false,
          },
        });

        if (!product || !product.isAvailable) {
          throw new Error(`দুঃখিত, '${product?.name || "নির্বাচিত পণ্য"}' বর্তমানে পাওয়া যাচ্ছে না।`);
        }

        let variant = null;
        let unitSellingPrice = product.regularPrice;
        let appliedOfferPrice = product.offerPrice;
        let unitPurchaseCost = product.actualPurchaseCost;
        let variantInfo = "Standard";
        let size = "Free Size";
        let color = "Standard";
        let sku = product.sku || `ZQ-${product.id.slice(0, 6)}`;
        let availableStock = product.availableStock;
        let itemImage = product.images[0]?.url || "/placeholder.jpg";

        if (item.variantId) {
          if (!product.variants || product.variants.length === 0) {
            throw new Error(`নির্বাচিত ভ্যারিয়েন্ট খুঁজে পাওয়া যায়নি।`);
          }
          variant = product.variants[0];
          if (!variant.isAvailable) {
            throw new Error(`দুঃখিত, '${product.name}' এর (${variant.color} - ${variant.size}) ভ্যারিয়েন্ট স্টক আউট।`);
          }
          availableStock = variant.stockQuantity;
          unitSellingPrice = variant.regularPrice;
          appliedOfferPrice = variant.offerPrice;
          unitPurchaseCost = variant.actualPurchaseCost;
          size = variant.size;
          color = variant.color;
          variantInfo = `${variant.color} / ${variant.size}`;
          sku = variant.sku;
          if (variant.imageUrl) itemImage = variant.imageUrl;
        }

        if (availableStock < qty) {
          throw new Error(
            `দুঃখিত, '${product.name}' (${variantInfo}) এর পর্যাপ্ত স্টক নেই। বর্তমান অবশিষ্ট স্টক: ${availableStock} টি।`
          );
        }

        const effectiveUnitSelling = appliedOfferPrice !== null && appliedOfferPrice !== undefined
          ? appliedOfferPrice
          : unitSellingPrice;

        const itemSubtotal = effectiveUnitSelling * qty;
        const itemTotalPurchaseCost = unitPurchaseCost * qty;
        subtotal += itemSubtotal;

        // Deduct inventory atomically
        if (variant) {
          const updatedVariant = await tx.productVariant.update({
            where: { id: variant.id },
            data: { stockQuantity: { decrement: qty } },
          });

          // Also keep product availableStock in sync
          await tx.product.update({
            where: { id: product.id },
            data: { availableStock: { decrement: qty } },
          });

          // Record inventory log
          await tx.inventoryTransaction.create({
            data: {
              productId: product.id,
              variantId: variant.id,
              type: "ORDER_PLACED",
              quantityChange: -qty,
              previousStock: availableStock,
              newStock: updatedVariant.stockQuantity,
              unitCost: unitPurchaseCost,
              recordedBy: "SYSTEM_ORDER",
              notes: `Order placed for ${qty} unit(s)`,
            },
          });
        } else {
          const updatedProduct = await tx.product.update({
            where: { id: product.id },
            data: { availableStock: { decrement: qty } },
          });

          await tx.inventoryTransaction.create({
            data: {
              productId: product.id,
              type: "ORDER_PLACED",
              quantityChange: -qty,
              previousStock: availableStock,
              newStock: updatedProduct.availableStock,
              unitCost: unitPurchaseCost,
              recordedBy: "SYSTEM_ORDER",
              notes: `Order placed for ${qty} unit(s)`,
            },
          });
        }

        orderItemsData.push({
          productId: product.id,
          variantId: variant?.id || null,
          productName: product.name,
          productImage: itemImage,
          variantInfo,
          sku,
          size,
          color,
          fabric: product.fabric,
          unitSellingPrice,
          appliedOfferPrice,
          unitPurchaseCost,
          quantity: qty,
          subtotal: itemSubtotal,
          totalPurchaseCost: itemTotalPurchaseCost,
          groupName: product.group?.name || null,
          groupId: product.group?.id || null,
        });
      }

      // Calculate shipping
      const shippingCharge = subtotal >= freeShippingThreshold ? 0 : applicableShippingFee;
      const totalAmount = subtotal + shippingCharge;

      // Generate unique order number (e.g. ZQ-ORD-20261017-0042)
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `ZQ-${dateStr}-${randomSuffix}`;

      // Create Order
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          customerId: customer.customerId,
          customerName: fullName.trim(),
          phone: cleanPhone,
          whatsappNumber: whatsappNumber ? whatsappNumber.trim() : null,
          deliveryAddress: deliveryAddress.trim(),
          deliveryInstructions: deliveryInstructions ? deliveryInstructions.trim() : null,
          status: "PENDING",
          customerFacingStatus: "Order Placed",
          subtotal,
          shippingCharge,
          discount: 0,
          totalAmount,
          paymentMethod: "CASH_ON_DELIVERY",
          paymentStatus: "UNPAID",
          items: {
            create: orderItemsData,
          },
          statusHistory: {
            create: [
              {
                status: "PENDING",
                customerFacingStatus: "Order Placed",
                note: "Order placed via website (Cash on Delivery)",
                changedBy: "CUSTOMER",
              },
            ],
          },
        },
        include: {
          items: true,
          statusHistory: true,
        },
      });

      // Clear customer cart items if ordered from cart
      if (cartId) {
        await tx.cartItem.deleteMany({
          where: { cartId },
        });
      } else {
        // Also clean up matching items from customer's cart
        const customerCart = await tx.cart.findFirst({
          where: { customerId: customer.customerId },
        });
        if (customerCart) {
          const productIds = items.map((i: { productId: string }) => i.productId);
          await tx.cartItem.deleteMany({
            where: {
              cartId: customerCart.id,
              productId: { in: productIds },
            },
          });
        }
      }

      return createdOrder;
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        action: "ORDER_CREATED",
        targetType: "ORDER",
        targetId: newOrder.id,
        details: `New order ${newOrder.orderNumber} placed by ${newOrder.customerName} for ${newOrder.totalAmount} BDT`,
        performedBy: customer.phone,
      },
    });

    return NextResponse.json({
      success: true,
      order: newOrder,
      message: "আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে।",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "অর্ডার প্রক্রিয়াকরণে সমস্যা হয়েছে।";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
