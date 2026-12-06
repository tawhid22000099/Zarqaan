import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const customers = await prisma.customer.findMany({
      where: search.trim()
        ? {
            OR: [
              { phone: { contains: search.trim(), mode: "insensitive" } },
              { fullName: { contains: search.trim(), mode: "insensitive" } },
              { address: { contains: search.trim(), mode: "insensitive" } },
            ],
          }
        : {},
      orderBy: { createdAt: "desc" },
      include: {
        orders: {
          include: { items: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    const userSummaries = customers.map((c) => {
      const totalOrders = c.orders.length;
      let successfulOrders = 0;
      let pendingOrders = 0;
      let rejectedOrders = 0;
      let canceledOrders = 0;
      let totalOrderValue = 0;
      let realizedRevenue = 0;
      const productsOrderedSet = new Set<string>();
      const groupsOrderedSet = new Set<string>();

      for (const ord of c.orders) {
        totalOrderValue += ord.totalAmount;
        const isDelivered = ord.status === "DELIVERED";
        if (isDelivered) successfulOrders++;
        else if (ord.status === "REJECTED") rejectedOrders++;
        else if (ord.status === "CANCELED") canceledOrders++;
        else pendingOrders++;

        for (const item of ord.items) {
          productsOrderedSet.add(item.productName);
          if (item.groupName) groupsOrderedSet.add(item.groupName);
          if (isDelivered) {
            realizedRevenue += item.subtotal;
          }
        }
      }

      const lastOrderDate = c.orders.length > 0 ? c.orders[0].createdAt : null;

      return {
        id: c.id,
        phone: c.phone,
        fullName: c.fullName || "Unnamed Customer",
        address: c.address || "No address provided",
        altPhone: c.altPhone,
        isSuspended: c.isSuspended,
        createdAt: c.createdAt,
        totalOrders,
        successfulOrders,
        pendingOrders,
        rejectedOrders,
        canceledOrders,
        totalOrderValue,
        realizedRevenue,
        orderedProducts: Array.from(productsOrderedSet),
        orderedGroups: Array.from(groupsOrderedSet),
        lastOrderDate,
        orders: c.orders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          totalAmount: o.totalAmount,
          status: o.status,
          customerFacingStatus: o.customerFacingStatus,
          createdAt: o.createdAt,
          itemCount: o.items.length,
        })),
      };
    });

    return NextResponse.json({ users: userSummaries });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching users";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { customerId, isSuspended } = await req.json();
    if (!customerId) {
      return NextResponse.json({ error: "Customer ID required" }, { status: 400 });
    }

    const updated = await prisma.customer.update({
      where: { id: customerId },
      data: { isSuspended: Boolean(isSuspended) },
      select: { id: true, phone: true, fullName: true, isSuspended: true },
    });

    await prisma.auditLog.create({
      data: {
        action: isSuspended ? "SUSPEND_CUSTOMER" : "REACTIVATE_CUSTOMER",
        targetType: "CUSTOMER",
        targetId: customerId,
        details: `Customer ${updated.phone} (${updated.fullName || "N/A"}) was ${isSuspended ? "suspended" : "reactivated"} by admin`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, customer: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error updating customer status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
