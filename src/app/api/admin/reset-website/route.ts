import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { cleanupUnusedMediaUrls, parseMediaUrlsJson } from "@/lib/mediaCleanup";

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { firstPassword, secondPassword } = body;

    // Validate 1st Password (ZARQAAN PASS - Strictly Case-Sensitive)
    if (!firstPassword || String(firstPassword).trim() !== "ZARQAAN PASS") {
      return NextResponse.json(
        { error: "প্রথম পাসওয়ার্ডটি সঠিক নয়! পাসওয়ার্ডটি কেস-সেন্সিটিভ (হুবহু বড় হাতের অক্ষরে ZARQAAN PASS দিন)।" },
        { status: 400 }
      );
    }

    // Validate 2nd Password (ZARQAAN PASSWD - Strictly Case-Sensitive)
    if (!secondPassword || String(secondPassword).trim() !== "ZARQAAN PASSWD") {
      return NextResponse.json(
        { error: "রিসেট পাসওয়ার্ডটি সঠিক নয়! পাসওয়ার্ডটি কেস-সেন্সিটিভ (হুবহু বড় হাতের অক্ষরে ZARQAAN PASSWD দিন)।" },
        { status: 400 }
      );
    }

    // Collect all managed media URLs before wiping the database
    const [allProductImages, allVariants, allGroups, allOrderItems, allReviews] = await Promise.all([
      prisma.productImage.findMany({ select: { url: true } }),
      prisma.productVariant.findMany({ select: { imageUrl: true } }),
      prisma.productGroup.findMany({ select: { coverImage: true } }),
      prisma.orderItem.findMany({ select: { productImage: true } }),
      prisma.customerReview.findMany({ select: { mediaUrls: true } }),
    ]);

    const candidateMediaUrls: Array<string | null | undefined> = [
      ...allProductImages.map((i) => i.url),
      ...allVariants.map((v) => v.imageUrl),
      ...allGroups.map((g) => g.coverImage),
      ...allOrderItems.map((oi) => oi.productImage),
      ...allReviews.flatMap((r) => parseMediaUrlsJson(r.mediaUrls)),
    ];

    // ---------------- EXECUTE COMPLETE WEBSITE DATA WIPE ----------------
    // 1. Wipe Order & Customer Transaction Data
    await prisma.orderStatusHistory.deleteMany({});
    await prisma.orderItem.deleteMany({});
    await prisma.customerReview.deleteMany({});
    await prisma.inventoryTransaction.deleteMany({});
    await prisma.order.deleteMany({});

    // 2. Wipe Cart and Customers
    await prisma.cartItem.deleteMany({});
    await prisma.cart.deleteMany({});
    await prisma.customer.deleteMany({});

    // 3. Wipe Catalog: Variants, Images, Products, Groups
    await prisma.productVariant.deleteMany({});
    await prisma.productImage.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.productGroup.deleteMany({});

    // 4. Wipe History & Cleanup Reports
    await prisma.reportCleanupHistory.deleteMany({});
    await prisma.auditLog.deleteMany({});

    // 5. Create Fresh Audit Log of the Factory Reset
    await prisma.auditLog.create({
      data: {
        action: "WEBSITE_FACTORY_RESET",
        targetType: "SYSTEM",
        details: `Website factory reset completed. All products, groups, orders, customers, and activity histories permanently wiped. Performed by: ${admin.username}`,
        performedBy: admin.username,
      },
    });

    // 6. Clean up all wiped images from Cloudinary / local uploads (retains store settings logo/banners)
    await cleanupUnusedMediaUrls(candidateMediaUrls);

    // Revalidate frontend and admin paths
    try {
      revalidatePath("/", "layout");
      revalidatePath("/products");
      revalidatePath("/cart");
      revalidatePath("/checkout");
      revalidatePath("/admin/activities");
      revalidatePath("/admin/products");
      revalidatePath("/admin/orders");
      revalidatePath("/admin/settings/history");
    } catch {
      // Revalidation errors in background are non-blocking
    }

    return NextResponse.json({
      success: true,
      message:
        "ওয়েবসাইট সম্পূর্ণ ক্লিন ও রিসেট করা হয়েছে! সমস্ত প্রোডাক্ট, ক্যাটাগরি, অর্ডার, কাস্টমার এবং হিস্ট্রি সম্পূর্ণ মুছে নতুনভাবে শুরু করার জন্য প্রস্তুত।",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error executing factory reset";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
