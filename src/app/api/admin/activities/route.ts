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
    const filter = searchParams.get("filter") || "all"; // 'all', 'today', 'week', 'this_month', 'last_month', 'custom'
    const customStart = searchParams.get("startDate");
    const customEnd = searchParams.get("endDate");

    // Load store settings for low stock threshold
    const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });
    const lowStockThreshold = settings?.lowStockThreshold || 5;

    // 1. Current Stock Calculations (Sections 5.1, 5.2, 5.3)
    const products = await prisma.product.findMany({
      include: {
        variants: true,
        group: true,
      },
    });

    let currentStockSellingValue = 0;
    let currentStockPurchaseCost = 0;
    let currentStockQuantity = 0;

    const lowStockProducts: Array<{
      id: string;
      name: string;
      sku: string | null;
      stock: number;
      groupName: string | null;
    }> = [];

    const stockOutProducts: Array<{
      id: string;
      name: string;
      sku: string | null;
      groupName: string | null;
    }> = [];

    // Group inventory tracking maps
    const groupInventoryMap = new Map<
      string,
      {
        groupId: string;
        groupName: string;
        currentStockQty: number;
        currentStockSellingValue: number;
        currentStockPurchaseCost: number;
      }
    >();

    for (const p of products) {
      const gId = p.groupId || "standalone";
      const gName = p.group?.name || "Standalone Products";

      if (!groupInventoryMap.has(gId)) {
        groupInventoryMap.set(gId, {
          groupId: gId,
          groupName: gName,
          currentStockQty: 0,
          currentStockSellingValue: 0,
          currentStockPurchaseCost: 0,
        });
      }
      const gInv = groupInventoryMap.get(gId)!;

      if (p.variants && p.variants.length > 0) {
        let pTotalStock = 0;
        for (const v of p.variants) {
          const qty = v.stockQuantity;
          pTotalStock += qty;
          const effectivePrice = v.offerPrice !== null && v.offerPrice !== undefined ? v.offerPrice : (v.regularPrice || p.regularPrice);
          const cost = (v.actualPurchaseCost !== null && v.actualPurchaseCost !== undefined && v.actualPurchaseCost > 0) ? v.actualPurchaseCost : (p.actualPurchaseCost || 0);

          currentStockQuantity += qty;
          currentStockSellingValue += qty * effectivePrice;
          currentStockPurchaseCost += qty * cost;

          gInv.currentStockQty += qty;
          gInv.currentStockSellingValue += qty * effectivePrice;
          gInv.currentStockPurchaseCost += qty * cost;
        }

        if (pTotalStock === 0) {
          stockOutProducts.push({ id: p.id, name: p.name, sku: p.sku, groupName: p.group?.name || null });
        } else if (pTotalStock <= lowStockThreshold) {
          lowStockProducts.push({ id: p.id, name: p.name, sku: p.sku, stock: pTotalStock, groupName: p.group?.name || null });
        }
      } else {
        const qty = p.availableStock;
        const effectivePrice = p.offerPrice !== null && p.offerPrice !== undefined ? p.offerPrice : p.regularPrice;
        const cost = p.actualPurchaseCost || 0;

        currentStockQuantity += qty;
        currentStockSellingValue += qty * effectivePrice;
        currentStockPurchaseCost += qty * cost;

        gInv.currentStockQty += qty;
        gInv.currentStockSellingValue += qty * effectivePrice;
        gInv.currentStockPurchaseCost += qty * cost;

        if (qty === 0) {
          stockOutProducts.push({ id: p.id, name: p.name, sku: p.sku, groupName: p.group?.name || null });
        } else if (qty <= lowStockThreshold) {
          lowStockProducts.push({ id: p.id, name: p.name, sku: p.sku, stock: qty, groupName: p.group?.name || null });
        }
      }
    }

    const potentialStockProfit = currentStockSellingValue - currentStockPurchaseCost;

    // 2. Lifetime Received Products Calculations (Sections 5.4, 5.5)
    const stockReceivedTransactions = await prisma.inventoryTransaction.findMany({
      where: {
        type: { in: ["INITIAL_STOCK", "RESTOCK"] },
      },
      include: {
        product: { select: { regularPrice: true, offerPrice: true } },
      },
    });

    let totalReceivedStockSellingValue = 0;
    let totalReceivedStockPurchaseCost = 0;

    for (const t of stockReceivedTransactions) {
      const qty = t.quantityChange;
      const unitCost = t.unitCost || 0;
      const unitSell = t.product?.offerPrice || t.product?.regularPrice || unitCost;

      totalReceivedStockPurchaseCost += qty * unitCost;
      totalReceivedStockSellingValue += qty * unitSell;
    }

    // 3. Orders and Sales Metrics (Sections 5.6 - 5.12)
    const allOrders = await prisma.order.findMany({
      include: {
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();
    // Dhaka timezone calculation offsets if needed, or JS Date ranges
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    let totalSoldProductUnits = 0;
    let totalRealizedRevenue = 0;
    let totalCostOfSoldProducts = 0;
    let totalSuccessfulOrders = 0;
    let currentPendingOrders = 0;
    let totalRejectedOrders = 0;
    let totalCanceledOrders = 0;

    // Last Month specific aggregations (Sections 5.13 - 5.16)
    let lastMonthTotalOrders = 0;
    let lastMonthRealizedRevenue = 0;
    let lastMonthCostOfSoldProducts = 0;

    // Time-filtered metrics
    let filteredRevenue = 0;
    let filteredCostOfSoldProducts = 0;
    let filteredGrossProfit = 0;
    let filteredOrdersCount = 0;
    let filteredSoldUnits = 0;

    // Group Sales Performance Map (Section 5.17)
    const groupSalesMap = new Map<
      string,
      {
        groupId: string;
        groupName: string;
        totalOrdersCount: number;
        totalOrderedItems: number;
        deliveredItemsCount: number;
        pendingOrdersCount: number;
        rejectedOrdersCount: number;
        canceledOrdersCount: number;
        totalOrderValue: number;
        realizedRevenue: number;
        costOfSoldProducts: number;
        grossProfit: number;
      }
    >();

    // Product performance map (Best selling)
    const productSalesMap = new Map<
      string,
      {
        productId: string;
        productName: string;
        deliveredUnits: number;
        revenue: number;
        profit: number;
      }
    >();

    // Helper to initialize group sales tracker
    function getGroupSales(gId: string, gName: string) {
      if (!groupSalesMap.has(gId)) {
        groupSalesMap.set(gId, {
          groupId: gId,
          groupName: gName,
          totalOrdersCount: 0,
          totalOrderedItems: 0,
          deliveredItemsCount: 0,
          pendingOrdersCount: 0,
          rejectedOrdersCount: 0,
          canceledOrdersCount: 0,
          totalOrderValue: 0,
          realizedRevenue: 0,
          costOfSoldProducts: 0,
          grossProfit: 0,
        });
      }
      return groupSalesMap.get(gId)!;
    }

    for (const order of allOrders) {
      const orderDate = new Date(order.createdAt);
      const isDelivered = order.status === "DELIVERED";
      const isPending = !["DELIVERED", "REJECTED", "CANCELED"].includes(order.status);
      const isRejected = order.status === "REJECTED";
      const isCanceled = order.status === "CANCELED";

      // Overall counters
      if (isDelivered) totalSuccessfulOrders++;
      if (isPending) currentPendingOrders++;
      if (isRejected) totalRejectedOrders++;
      if (isCanceled) totalCanceledOrders++;

      // Track last month specifically
      if (orderDate >= startOfLastMonth && orderDate <= endOfLastMonth) {
        lastMonthTotalOrders++;
        if (isDelivered) {
          for (const item of order.items) {
            lastMonthRealizedRevenue += item.subtotal;
            lastMonthCostOfSoldProducts += item.totalPurchaseCost;
          }
        }
      }

      // Track active filter for overview cards
      let matchesFilter = true;
      if (filter === "today") {
        matchesFilter = orderDate >= startOfToday;
      } else if (filter === "week") {
        matchesFilter = orderDate >= startOfWeek;
      } else if (filter === "this_month") {
        matchesFilter = orderDate >= startOfThisMonth;
      } else if (filter === "last_month") {
        matchesFilter = orderDate >= startOfLastMonth && orderDate <= endOfLastMonth;
      } else if (filter === "custom" && customStart && customEnd) {
        matchesFilter = orderDate >= new Date(customStart) && orderDate <= new Date(customEnd);
      }

      if (matchesFilter) {
        filteredOrdersCount++;
        if (isDelivered) {
          for (const item of order.items) {
            filteredSoldUnits += item.quantity;
            filteredRevenue += item.subtotal;
            filteredCostOfSoldProducts += item.totalPurchaseCost;
            filteredGrossProfit += item.subtotal - item.totalPurchaseCost;
          }
        }
      }

      // Group-level attribution for items in this order
      // Note: Group attribution uses item-level breakdown to avoid double-counting multi-group orders
      const groupsInOrder = new Set<string>();

      for (const item of order.items) {
        const gId = item.groupId || "standalone";
        const gName = item.groupName || "Standalone Products";
        groupsInOrder.add(gId);

        const gSales = getGroupSales(gId, gName);
        gSales.totalOrderedItems += item.quantity;
        gSales.totalOrderValue += item.subtotal;

        if (isDelivered) {
          totalSoldProductUnits += item.quantity;
          totalRealizedRevenue += item.subtotal;
          totalCostOfSoldProducts += item.totalPurchaseCost;

          gSales.deliveredItemsCount += item.quantity;
          gSales.realizedRevenue += item.subtotal;
          gSales.costOfSoldProducts += item.totalPurchaseCost;
          gSales.grossProfit += item.subtotal - item.totalPurchaseCost;

          // Best selling product aggregation
          if (item.productId) {
            if (!productSalesMap.has(item.productId)) {
              productSalesMap.set(item.productId, {
                productId: item.productId,
                productName: item.productName,
                deliveredUnits: 0,
                revenue: 0,
                profit: 0,
              });
            }
            const pStats = productSalesMap.get(item.productId)!;
            pStats.deliveredUnits += item.quantity;
            pStats.revenue += item.subtotal;
            pStats.profit += item.subtotal - item.totalPurchaseCost;
          }
        }
      }

      for (const gId of groupsInOrder) {
        const gSales = groupSalesMap.get(gId)!;
        gSales.totalOrdersCount++;
        if (isPending) gSales.pendingOrdersCount++;
        if (isRejected) gSales.rejectedOrdersCount++;
        if (isCanceled) gSales.canceledOrdersCount++;
      }
    }

    const totalRealizedGrossProfit = totalRealizedRevenue - totalCostOfSoldProducts;
    const lastMonthGrossProfit = lastMonthRealizedRevenue - lastMonthCostOfSoldProducts;

    // Combine Group Sales with Inventory for complete Section 5.17 reporting
    const allGroupIds = new Set([...groupSalesMap.keys(), ...groupInventoryMap.keys()]);
    const groupReports = Array.from(allGroupIds).map((gId) => {
      const gSales = groupSalesMap.get(gId) || {
        groupId: gId,
        groupName: groupInventoryMap.get(gId)?.groupName || "Unknown",
        totalOrdersCount: 0,
        totalOrderedItems: 0,
        deliveredItemsCount: 0,
        pendingOrdersCount: 0,
        rejectedOrdersCount: 0,
        canceledOrdersCount: 0,
        totalOrderValue: 0,
        realizedRevenue: 0,
        costOfSoldProducts: 0,
        grossProfit: 0,
      };

      const gInv = groupInventoryMap.get(gId) || {
        groupId: gId,
        groupName: gSales.groupName,
        currentStockQty: 0,
        currentStockSellingValue: 0,
        currentStockPurchaseCost: 0,
      };

      const potProfit = gInv.currentStockSellingValue - gInv.currentStockPurchaseCost;

      return {
        groupId: gId,
        groupName: gSales.groupName,
        totalOrdersCount: gSales.totalOrdersCount,
        totalOrderedItems: gSales.totalOrderedItems,
        deliveredItemsCount: gSales.deliveredItemsCount,
        pendingOrdersCount: gSales.pendingOrdersCount,
        rejectedOrdersCount: gSales.rejectedOrdersCount,
        canceledOrdersCount: gSales.canceledOrdersCount,
        totalOrderValue: gSales.totalOrderValue,
        realizedRevenue: gSales.realizedRevenue,
        costOfSoldProducts: gSales.costOfSoldProducts,
        grossProfit: gSales.grossProfit,
        currentStockQty: gInv.currentStockQty,
        currentStockSellingValue: gInv.currentStockSellingValue,
        currentStockPurchaseCost: gInv.currentStockPurchaseCost,
        potentialStockProfit: potProfit,
      };
    });

    // Best selling products (Top 5)
    const bestSellingProducts = Array.from(productSalesMap.values())
      .sort((a, b) => b.deliveredUnits - a.deliveredUnits)
      .slice(0, 5);

    // Monthly Trend Data (Last 6 months)
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const mEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const label = d.toLocaleString("en-US", { month: "short", year: "numeric" });

      let mRev = 0;
      let mCost = 0;
      let mOrders = 0;

      for (const ord of allOrders) {
        const oDate = new Date(ord.createdAt);
        if (oDate >= mStart && oDate <= mEnd) {
          mOrders++;
          if (ord.status === "DELIVERED") {
            for (const item of ord.items) {
              mRev += item.subtotal;
              mCost += item.totalPurchaseCost;
            }
          }
        }
      }

      monthlyTrends.push({
        label,
        revenue: mRev,
        profit: mRev - mCost,
        orders: mOrders,
      });
    }

    // Recent 5 orders for Quick Access
    const recentOrders = allOrders.slice(0, 5).map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      phone: o.phone,
      totalAmount: o.totalAmount,
      status: o.status,
      customerFacingStatus: o.customerFacingStatus,
      itemCount: o.items.length,
      createdAt: o.createdAt,
    }));

    // Comprehensive Product Profit Ledger (Section 5 Product Breakdown)
    const allProductReports = products.map((p) => {
      let totalStock = 0;
      let totalStockCost = 0;
      let totalStockSellingValue = 0;
      const basePrice = p.offerPrice !== null && p.offerPrice !== undefined ? p.offerPrice : p.regularPrice;
      let baseCost = p.actualPurchaseCost || 0;

      if (p.variants && p.variants.length > 0) {
        for (const v of p.variants) {
          const qty = v.stockQuantity;
          const vCost =
            v.actualPurchaseCost !== null && v.actualPurchaseCost !== undefined && v.actualPurchaseCost > 0
              ? v.actualPurchaseCost
              : baseCost;
          const vPrice =
            v.offerPrice !== null && v.offerPrice !== undefined ? v.offerPrice : (v.regularPrice || basePrice);
          totalStock += qty;
          totalStockCost += qty * vCost;
          totalStockSellingValue += qty * vPrice;
        }
        if (baseCost === 0 && p.variants[0]?.actualPurchaseCost) {
          baseCost = p.variants[0].actualPurchaseCost;
        }
      } else {
        totalStock = p.availableStock;
        totalStockCost = totalStock * baseCost;
        totalStockSellingValue = totalStock * basePrice;
      }

      const unitProfit = basePrice - baseCost;
      const profitMargin = basePrice > 0 ? (unitProfit / basePrice) * 100 : 0;
      const potProfit = totalStockSellingValue - totalStockCost;
      const pSales = productSalesMap.get(p.id);

      return {
        id: p.id,
        name: p.name,
        sku: p.sku || p.variants?.[0]?.sku || "N/A",
        groupName: p.group?.name || "Standalone",
        regularPrice: p.regularPrice,
        offerPrice: p.offerPrice,
        unitSellingPrice: basePrice,
        unitCost: baseCost,
        unitProfit,
        profitMargin,
        stockQuantity: totalStock,
        totalStockCost,
        totalStockSellingValue,
        potentialStockProfit: potProfit,
        soldUnits: pSales?.deliveredUnits || 0,
        realizedProfit: pSales?.profit || 0,
      };
    });

    return NextResponse.json({
      metrics: {
        // 5.1
        currentStockSellingValue,
        // 5.2
        currentStockPurchaseCost,
        // 5.3
        potentialStockProfit,
        currentStockQuantity,
        // 5.4
        totalReceivedStockSellingValue,
        // 5.5
        totalReceivedStockPurchaseCost,
        // 5.6
        totalSoldProductUnits,
        // 5.7
        totalRealizedRevenue,
        // 5.8
        totalCostOfSoldProducts,
        // 5.9
        totalRealizedGrossProfit,
        // 5.10
        totalSuccessfulOrders,
        // 5.11
        currentPendingOrders,
        // 5.12
        totalRejectedOrders,
        totalCanceledOrders,
        // 5.13 - 5.16
        lastMonth: {
          totalOrders: lastMonthTotalOrders,
          realizedRevenue: lastMonthRealizedRevenue,
          costOfSoldProducts: lastMonthCostOfSoldProducts,
          grossProfit: lastMonthGrossProfit,
        },
        // Filtered snapshot
        filtered: {
          revenue: filteredRevenue,
          costOfSoldProducts: filteredCostOfSoldProducts,
          grossProfit: filteredGrossProfit,
          ordersCount: filteredOrdersCount,
          soldUnits: filteredSoldUnits,
        },
      },
      // 5.17
      groupReports,
      // Product Ledger Breakdown
      allProductReports,
      // Extras
      lowStockProducts,
      stockOutProducts,
      bestSellingProducts,
      monthlyTrends,
      recentOrders,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error compiling activities dashboard";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
