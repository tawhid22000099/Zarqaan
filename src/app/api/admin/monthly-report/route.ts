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
    const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1), 10);
    const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()), 10);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    // Fetch orders in this period
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        items: true,
      },
    });

    // Stock received during this period
    const stockTransactions = await prisma.inventoryTransaction.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        type: { in: ["INITIAL_STOCK", "RESTOCK"] },
      },
    });

    let newStockUnits = 0;
    let newStockCost = 0;
    for (const st of stockTransactions) {
      newStockUnits += st.quantityChange;
      newStockCost += st.quantityChange * (st.unitCost || 0);
    }

    const totalOrders = orders.length;
    let successfulOrders = 0;
    let pendingOrders = 0;
    let rejectedOrders = 0;
    let canceledOrders = 0;
    let totalSoldItems = 0;
    let totalOrderValue = 0;
    let realizedRevenue = 0;
    let costOfSoldProducts = 0;

    // Group sales map for this month
    const groupSales = new Map<
      string,
      {
        groupName: string;
        ordersCount: number;
        itemsDelivered: number;
        revenue: number;
        cost: number;
        profit: number;
      }
    >();

    for (const order of orders) {
      totalOrderValue += order.totalAmount;

      const isDelivered = order.status === "DELIVERED";
      const isPending = !["DELIVERED", "REJECTED", "CANCELED"].includes(order.status);
      const isRejected = order.status === "REJECTED";
      const isCanceled = order.status === "CANCELED";

      if (isDelivered) successfulOrders++;
      if (isPending) pendingOrders++;
      if (isRejected) rejectedOrders++;
      if (isCanceled) canceledOrders++;

      for (const item of order.items) {
        const gName = item.groupName || "Standalone Products";
        if (!groupSales.has(gName)) {
          groupSales.set(gName, {
            groupName: gName,
            ordersCount: 0,
            itemsDelivered: 0,
            revenue: 0,
            cost: 0,
            profit: 0,
          });
        }
        const g = groupSales.get(gName)!;

        if (isDelivered) {
          totalSoldItems += item.quantity;
          realizedRevenue += item.subtotal;
          costOfSoldProducts += item.totalPurchaseCost;

          g.itemsDelivered += item.quantity;
          g.revenue += item.subtotal;
          g.cost += item.totalPurchaseCost;
          g.profit += item.subtotal - item.totalPurchaseCost;
        }
      }
    }

    const grossProfit = realizedRevenue - costOfSoldProducts;

    const groupBreakdown = Array.from(groupSales.values());

    return NextResponse.json({
      period: {
        month,
        year,
        monthName: startDate.toLocaleString("en-US", { month: "long" }),
        startDate,
        endDate,
      },
      stats: {
        totalOrders,
        successfulOrders,
        pendingOrders,
        rejectedOrders,
        canceledOrders,
        totalSoldItems,
        totalOrderValue,
        realizedRevenue,
        costOfSoldProducts,
        grossProfit,
        newStockUnits,
        newStockCost,
      },
      groupBreakdown,
      ordersSummary: orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        totalAmount: o.totalAmount,
        status: o.status,
        customerFacingStatus: o.customerFacingStatus,
        createdAt: o.createdAt,
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error generating monthly report";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
