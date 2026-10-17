import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCustomerSession, getAdminSession } from "@/lib/auth";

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
        product: { select: { name: true, sku: true } },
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
      customerName: r.customer?.fullName || `Customer ***${r.customer?.phone?.slice(-4)}`,
      productName: r.product?.name,
    }));

    return NextResponse.json({ reviews: safeReviews });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching reviews";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const customer = await getCustomerSession(req);
    if (!customer) {
      return NextResponse.json({ error: "রিভিউ দিতে অনুগ্রহ করে লগইন করুন।" }, { status: 401 });
    }

    const body = await req.json();
    const { productId, rating, comment, mediaUrls } = body;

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

    const isVerifiedPurchase = Boolean(deliveredOrder);

    const review = await prisma.customerReview.create({
      data: {
        productId,
        customerId: customer.customerId,
        orderId: deliveredOrder ? deliveredOrder.id : null,
        rating: starRating,
        comment: comment.trim(),
        mediaUrls: mediaUrls && Array.isArray(mediaUrls) ? JSON.stringify(mediaUrls) : null,
        isVerifiedPurchase,
        isApproved: true, // auto approved or pending moderation
        isHidden: false,
      },
    });

    return NextResponse.json({
      success: true,
      review,
      message: "আপনার মূল্যবান রিভিউর জন্য ধন্যবাদ!",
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

    return NextResponse.json({ success: true, review: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error updating review";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
