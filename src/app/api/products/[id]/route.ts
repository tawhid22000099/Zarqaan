import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession(req);
    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        group: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
        variants: {
          orderBy: { size: "asc" },
        },
        reviews: {
          where: admin ? {} : { isApproved: true, isHidden: false },
          orderBy: { createdAt: "desc" },
          include: {
            customer: { select: { fullName: true, phone: true } },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Average rating
    const approvedReviews = product.reviews.filter((r) => r.isApproved && !r.isHidden);
    const totalRating = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    const avgRating = approvedReviews.length > 0 ? Number((totalRating / approvedReviews.length).toFixed(1)) : 0;

    if (admin) {
      return NextResponse.json({
        product: { ...product, avgRating, reviewCount: approvedReviews.length },
      });
    }

    // Strip purchase cost for customers
    const { actualPurchaseCost: _hiddenCost, ...safeProduct } = product;
    const safeVariants = product.variants.map((v) => {
      const { actualPurchaseCost: _hiddenVarCost, ...safeV } = v;
      return safeV;
    });

    const safeReviews = approvedReviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      mediaUrls: r.mediaUrls,
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt,
      customerName: r.customer?.fullName || `Customer ***${r.customer?.phone?.slice(-4)}`,
    }));

    return NextResponse.json({
      product: {
        ...safeProduct,
        variants: safeVariants,
        reviews: safeReviews,
        avgRating,
        reviewCount: approvedReviews.length,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error loading product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      name,
      description,
      groupId,
      fabric,
      regularPrice,
      offerPrice,
      actualPurchaseCost,
      isAvailable,
      isFeatured,
      brand,
      tags,
      weight,
      images,
      variants,
    } = body;

    const parsedRegular = regularPrice !== undefined ? parseFloat(regularPrice) : existing.regularPrice;
    const parsedOffer = offerPrice !== undefined && offerPrice !== null ? parseFloat(offerPrice) : existing.offerPrice;
    const parsedCost = actualPurchaseCost !== undefined ? parseFloat(actualPurchaseCost) : existing.actualPurchaseCost;

    if (parsedOffer !== null && parsedOffer !== undefined && parsedOffer > parsedRegular) {
      return NextResponse.json({ error: "Offer price cannot exceed regular price" }, { status: 400 });
    }

    // Atomic update
    const updated = await prisma.$transaction(async (tx) => {
      // 1. Update images if supplied
      if (images && Array.isArray(images) && images.length > 0) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: images.map((img: { url: string; alt?: string; isPrimary?: boolean; displayOrder?: number }, idx: number) => ({
            productId: id,
            url: img.url,
            alt: img.alt || `${name || existing.name} image ${idx + 1}`,
            isPrimary: img.isPrimary !== undefined ? img.isPrimary : idx === 0,
            displayOrder: img.displayOrder !== undefined ? img.displayOrder : idx,
          })),
        });
      }

      // 2. Update variants if supplied
      let totalStock = existing.availableStock;
      if (variants && Array.isArray(variants)) {
        totalStock = 0;
        for (const [vIdx, v] of variants.entries()) {
          const varQty = parseInt(String(v.stockQuantity || 0), 10) || 0;
          totalStock += varQty;
          const varSku = v.sku || `${existing.sku}-V${vIdx + 1}`;

          if (v.id) {
            // Update existing variant
            const oldV = existing.variants.find((item) => item.id === v.id);
            const stockDiff = varQty - (oldV?.stockQuantity || 0);

            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                sku: varSku,
                color: v.color || "Standard",
                size: v.size || "Free Size",
                regularPrice: v.regularPrice ? parseFloat(v.regularPrice) : parsedRegular,
                offerPrice: v.offerPrice ? parseFloat(v.offerPrice) : parsedOffer,
                actualPurchaseCost: v.actualPurchaseCost ? parseFloat(v.actualPurchaseCost) : parsedCost,
                stockQuantity: varQty,
                isAvailable: v.isAvailable !== undefined ? Boolean(v.isAvailable) : true,
                imageUrl: v.imageUrl || null,
              },
            });

            // If stock changed manually, record inventory adjustment
            if (stockDiff !== 0) {
              await tx.inventoryTransaction.create({
                data: {
                  productId: id,
                  variantId: v.id,
                  type: "MANUAL_ADJUSTMENT",
                  quantityChange: stockDiff,
                  previousStock: oldV?.stockQuantity || 0,
                  newStock: varQty,
                  unitCost: v.actualPurchaseCost ? parseFloat(v.actualPurchaseCost) : parsedCost,
                  recordedBy: admin.username,
                  notes: `Manual stock adjustment of ${stockDiff > 0 ? "+" : ""}${stockDiff} units`,
                },
              });
            }
          } else {
            // New variant
            const newV = await tx.productVariant.create({
              data: {
                productId: id,
                sku: varSku,
                color: v.color || "Standard",
                size: v.size || "Free Size",
                regularPrice: v.regularPrice ? parseFloat(v.regularPrice) : parsedRegular,
                offerPrice: v.offerPrice ? parseFloat(v.offerPrice) : parsedOffer,
                actualPurchaseCost: v.actualPurchaseCost ? parseFloat(v.actualPurchaseCost) : parsedCost,
                stockQuantity: varQty,
                isAvailable: v.isAvailable !== undefined ? Boolean(v.isAvailable) : true,
                imageUrl: v.imageUrl || null,
              },
            });

            if (varQty > 0) {
              await tx.inventoryTransaction.create({
                data: {
                  productId: id,
                  variantId: newV.id,
                  type: "RESTOCK",
                  quantityChange: varQty,
                  previousStock: 0,
                  newStock: varQty,
                  unitCost: v.actualPurchaseCost ? parseFloat(v.actualPurchaseCost) : parsedCost,
                  recordedBy: admin.username,
                  notes: `Added new variant ${newV.sku} with initial stock`,
                },
              });
            }
          }
        }
      }

      // 3. Update product main record
      return await tx.product.update({
        where: { id },
        data: {
          name: name ? name.trim() : existing.name,
          description: description !== undefined ? description.trim() : existing.description,
          groupId: groupId === "none" ? null : groupId !== undefined ? groupId : existing.groupId,
          fabric: fabric !== undefined ? fabric : existing.fabric,
          regularPrice: parsedRegular,
          offerPrice: parsedOffer,
          actualPurchaseCost: parsedCost,
          availableStock: totalStock,
          isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : existing.isAvailable,
          isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : existing.isFeatured,
          brand: brand !== undefined ? brand : existing.brand,
          tags: tags !== undefined ? tags : existing.tags,
          weight: weight !== undefined ? weight : existing.weight,
        },
        include: {
          variants: true,
          images: true,
        },
      });
    });

    await prisma.auditLog.create({
      data: {
        action: "UPDATE_PRODUCT",
        targetType: "PRODUCT",
        targetId: id,
        details: `Updated product '${updated.name}' (Available: ${updated.isAvailable}, Stock: ${updated.availableStock})`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        _count: { select: { orderItems: true } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Safety rule (Section 6.2):
    // If product has been part of historical orders, preserve order history!
    if (product._count.orderItems > 0) {
      // Soft-deactivate product so order records remain intact
      await prisma.product.update({
        where: { id },
        data: {
          isAvailable: false,
          availableStock: 0,
        },
      });

      await prisma.auditLog.create({
        data: {
          action: "DEACTIVATE_PRODUCT",
          targetType: "PRODUCT",
          targetId: id,
          details: `Product '${product.name}' was deactivated (marked unavailable with 0 stock) to preserve ${product._count.orderItems} past order item records.`,
          performedBy: admin.username,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Product '${product.name}' deactivated and hidden to protect historical order records.`,
      });
    }

    // If never ordered, can safely hard delete
    await prisma.product.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: "DELETE_PRODUCT",
        targetType: "PRODUCT",
        targetId: id,
        details: `Deleted product '${product.name}'`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
