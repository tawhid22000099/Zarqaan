import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCustomerSession, getAdminSession } from "@/lib/auth";
import { cleanupUnusedMediaUrls, parseMediaUrlsJson } from "@/lib/mediaCleanup";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    const where: { productId?: string; isApproved?: boolean; isHidden?: boolean } = {};
    if (productId) where.productId = productId;
    if (!admin) {
      where.isApproved = true;
      where.isHidden = false;
    }

    const reviews = await prisma.customerReview.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { fullName: true, phone: true } },
        product: { select: { name: true, sku: true, slug: true } },
      },
    });

    const safeReviews = reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      mediaUrls: r.mediaUrls ? JSON.parse(r.mediaUrls) : [],
      isVerifiedPurchase: r.isVerifiedPurchase,
      isApproved: r.isApproved,
      isHidden: r.isHidden,
      createdAt: r.createdAt,
      customerName: r.customer?.fullName || `Customer ***${r.customer?.phone?.slice(-4) || "0000"}`,
      productName: r.product?.name,
      productSlug: r.product?.slug,
      productId: r.productId,
    }));

    return NextResponse.json({ reviews: safeReviews });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching reviews";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    const customer = await getCustomerSession(req);

    if (!customer && !admin) {
      return NextResponse.json({ error: "রিভিউ দিতে অনুগ্রহ করে লগইন করুন।" }, { status: 401 });
    }

    const body = await req.json();
    const { productId, rating, comment, mediaUrls, reviewerName, isVerified } = body;

    if (!productId) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 });
    }

    const starRating = parseInt(String(rating || 5), 10);
    if (starRating < 1 || starRating > 5) {
      return NextResponse.json({ error: "রেটিং ১ থেকে ৫ এর মধ্যে হতে হবে" }, { status: 400 });
    }

    if (!comment || !comment.trim()) {
      return NextResponse.json({ error: "আপনার অভিজ্ঞতা সম্পর্কে কিছু লিখুন" }, { status: 400 });
    }

    let customerIdToUse = customer?.customerId;
    let isVerifiedPurchase = false;

    if (admin) {
      isVerifiedPurchase = isVerified !== undefined ? Boolean(isVerified) : true;
      // If customer not logged in, find or create admin customer proxy
      if (!customerIdToUse) {
        let proxyCustomer = await prisma.customer.findFirst({
          where: { phone: "8801700000000" },
        });
        if (!proxyCustomer) {
          proxyCustomer = await prisma.customer.create({
            data: {
              phone: "8801700000000",
              passwordHash: "proxy_hash",
              fullName: reviewerName || "Verified Buyer",
            },
          });
        }
        customerIdToUse = proxyCustomer.id;
      }
    } else if (customer) {
      // Check if customer is a verified buyer of this product
      const deliveredOrder = await prisma.order.findFirst({
        where: {
          customerId: customer.customerId,
          status: "DELIVERED",
          items: {
            some: { productId },
          },
        },
      });
      isVerifiedPurchase = Boolean(deliveredOrder);
    }

    const review = await prisma.customerReview.create({
      data: {
        productId,
        customerId: customerIdToUse!,
        rating: starRating,
        comment: comment.trim(),
        mediaUrls: mediaUrls && Array.isArray(mediaUrls) ? JSON.stringify(mediaUrls) : null,
        isVerifiedPurchase,
        isApproved: true,
        isHidden: false,
      },
    });

    if (admin) {
      await prisma.auditLog.create({
        data: {
          action: "CREATE_CUSTOMER_REVIEW",
          targetType: "REVIEW",
          targetId: review.id,
          details: `Admin ${admin.username} created review for product ${productId}`,
          performedBy: admin.username,
        },
      });
    }

    return NextResponse.json({
      success: true,
      review,
      message: "রিভিউ সফলভাবে জমা নেওয়া হয়েছে!",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "রিভিউ জমা দেওয়া সম্ভব হয়নি।";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { reviewId, isApproved, isHidden } = await req.json();
    if (!reviewId) {
      return NextResponse.json({ error: "Review ID required" }, { status: 400 });
    }

    const updated = await prisma.customerReview.update({
      where: { id: reviewId },
      data: {
        isApproved: isApproved !== undefined ? Boolean(isApproved) : undefined,
        isHidden: isHidden !== undefined ? Boolean(isHidden) : undefined,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "UPDATE_REVIEW_STATUS",
        targetType: "REVIEW",
        targetId: reviewId,
        details: `Updated review status: approved=${isApproved}, hidden=${isHidden}`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, review: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error updating review";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");
    const isAll = searchParams.get("all") === "true";

    if (!id && !isAll) {
      try {
        const body = await req.json();
        id = body.id || body.reviewId;
      } catch {
        // empty body
      }
    }

    if (isAll) {
      const existingReviews = await prisma.customerReview.findMany({ select: { mediaUrls: true } });
      const count = existingReviews.length;
      const allMediaUrls = existingReviews.flatMap((r) => parseMediaUrlsJson(r.mediaUrls));

      await prisma.customerReview.deleteMany();
      await prisma.auditLog.create({
        data: {
          action: "DELETE_ALL_CUSTOMER_REVIEWS",
          targetType: "REVIEW",
          targetId: "ALL",
          details: `Admin ${admin.username} deleted all customer reviews (${count} reviews deleted)`,
          performedBy: admin.username,
        },
      });
      await cleanupUnusedMediaUrls(allMediaUrls);
      return NextResponse.json({
        success: true,
        message: "সকল রেটিং ও রিভিউ সফলভাবে মুছে ফেলা হয়েছে।",
      });
    }

    if (!id) {
      return NextResponse.json({ error: "Review ID is required" }, { status: 400 });
    }

    const reviewToDelete = await prisma.customerReview.findUnique({
      where: { id },
      select: { mediaUrls: true },
    });

    await prisma.customerReview.delete({
      where: { id },
    });

    if (reviewToDelete?.mediaUrls) {
      await cleanupUnusedMediaUrls(parseMediaUrlsJson(reviewToDelete.mediaUrls));
    }

    await prisma.auditLog.create({
      data: {
        action: "DELETE_CUSTOMER_REVIEW",
        targetType: "REVIEW",
        targetId: id,
        details: `Admin ${admin.username} deleted review ID ${id}`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({
      success: true,
      message: "রেটিং ও রিভিউ সফলভাবে ডিলিট করা হয়েছে।",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error deleting review";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
