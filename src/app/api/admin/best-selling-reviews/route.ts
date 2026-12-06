import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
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

    // 1. Fetch Store Settings
    const storeSettings = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });

    let config = {
      bestSellingMode: "auto", // "auto" | "manual"
      manualBestSellingIds: [] as string[],
      topRatedMode: "auto", // "auto" | "manual"
      manualTopRatedIds: [] as string[],
    };

    if (storeSettings?.homepageConfig) {
      try {
        const parsed = JSON.parse(storeSettings.homepageConfig);
        if (parsed.bestSellingAndReviews) {
          config = {
            ...config,
            ...parsed.bestSellingAndReviews,
          };
        }
      } catch {
        // use default config
      }
    }

    // 2. Fetch all active products for the picker
    const allProducts = await prisma.product.findMany({
      where: { isAvailable: true },
      orderBy: { createdAt: "desc" },
      include: {
        images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }], take: 1 },
        group: { select: { name: true } },
        reviews: {
          where: { isApproved: true, isHidden: false },
          select: { rating: true },
        },
      },
    });

    // 3. Compute Automatic Best Selling (Top 5 based on OrderItem sales)
    const salesGrouped = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      where: {
        productId: { not: null },
        order: {
          status: { notIn: ["REJECTED", "CANCELED"] },
        },
      },
      orderBy: {
        _sum: { quantity: "desc" },
      },
      take: 10,
    });

    const salesMap = new Map<string, number>();
    salesGrouped.forEach((s) => {
      if (s.productId && s._sum.quantity) {
        salesMap.set(s.productId, s._sum.quantity);
      }
    });

    // Rank products by actual sales, fallback to isBestseller or stock/creation
    const rankedBySales = [...allProducts]
      .map((p) => ({
        ...p,
        salesCount: salesMap.get(p.id) || (p.isBestseller ? 15 : 0),
      }))
      .sort((a, b) => {
        if (b.salesCount !== a.salesCount) return b.salesCount - a.salesCount;
        if (a.isBestseller && !b.isBestseller) return -1;
        if (!a.isBestseller && b.isBestseller) return 1;
        return 0;
      })
      .slice(0, 5);

    // 4. Compute Automatic Top Rated (Top 5 based on CustomerReviews)
    const rankedByRating = [...allProducts]
      .map((p) => {
        const totalRating = p.reviews.reduce((acc, r) => acc + r.rating, 0);
        const avg = p.reviews.length > 0 ? totalRating / p.reviews.length : (p.isBestseller ? 4.9 : 4.8);
        return {
          ...p,
          avgRating: Number(avg.toFixed(1)),
          reviewCount: p.reviews.length,
        };
      })
      .sort((a, b) => {
        if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
        if (b.reviewCount !== a.reviewCount) return b.reviewCount - a.reviewCount;
        return 0;
      })
      .slice(0, 5);

    // 5. Fetch manual selections if configured
    const manualBestSelling = config.manualBestSellingIds.length > 0
      ? config.manualBestSellingIds
          .map((id) => allProducts.find((p) => p.id === id))
          .filter(Boolean)
      : rankedBySales;

    const manualTopRated = config.manualTopRatedIds.length > 0
      ? config.manualTopRatedIds
          .map((id) => allProducts.find((p) => p.id === id))
          .filter(Boolean)
      : rankedByRating;

    return NextResponse.json({
      config,
      autoBestSelling: rankedBySales,
      autoTopRated: rankedByRating,
      manualBestSelling,
      manualTopRated,
      allProducts: allProducts.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        regularPrice: p.regularPrice,
        offerPrice: p.offerPrice,
        image: p.images[0]?.url || "/placeholder.jpg",
        groupName: p.group?.name || "Uncategorized",
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error loading best selling & review settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const {
      bestSellingMode = "auto",
      manualBestSellingIds = [],
      topRatedMode = "auto",
      manualTopRatedIds = [],
    } = body;

    // Validate maximum 5 items per section
    const sanitizedBestSellingIds = (manualBestSellingIds as string[]).slice(0, 5);
    const sanitizedTopRatedIds = (manualTopRatedIds as string[]).slice(0, 5);

    // Load existing homepage config
    const currentSettings = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });

    let currentHomepageConfig: Record<string, unknown> = {};
    if (currentSettings?.homepageConfig) {
      try {
        currentHomepageConfig = JSON.parse(currentSettings.homepageConfig);
      } catch {
        currentHomepageConfig = {};
      }
    }

    currentHomepageConfig.bestSellingAndReviews = {
      bestSellingMode,
      manualBestSellingIds: sanitizedBestSellingIds,
      topRatedMode,
      manualTopRatedIds: sanitizedTopRatedIds,
    };

    await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {
        homepageConfig: JSON.stringify(currentHomepageConfig),
      },
      create: {
        id: "default",
        homepageConfig: JSON.stringify(currentHomepageConfig),
      },
    });

    // Revalidate paths
    revalidatePath("/");
    revalidatePath("/admin/best-selling-reviews");

    return NextResponse.json({
      success: true,
      message: "টপ সেলিং ও রিভিউ পণ্য সেটিংস সফলভাবে সংরক্ষিত হয়েছে!",
      config: currentHomepageConfig.bestSellingAndReviews,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error saving best selling & review settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
