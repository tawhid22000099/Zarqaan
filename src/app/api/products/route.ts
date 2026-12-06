import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    const { searchParams } = new URL(req.url);

    const query = searchParams.get("q") || "";
    const groupParam = searchParams.get("group") || "all"; // 'all', 'standalone', or groupId/slug
    const minPrice = searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined;
    const stockStatus = searchParams.get("stock"); // 'in_stock', 'low_stock', 'out_of_stock'
    const sort = searchParams.get("sort") || "newest"; // 'newest', 'price_asc', 'price_desc', 'name', 'featured'
    const featuredOnly = searchParams.get("featured") === "true";
    const bestsellerOnly = searchParams.get("bestseller") === "true";
    const availableOnly = searchParams.get("availableOnly") !== "false" && !admin;

    // Building where query
    const where: Prisma.ProductWhereInput = {};

    if (availableOnly) {
      where.isAvailable = true;
    }

    if (featuredOnly) {
      where.isFeatured = true;
    }

    if (bestsellerOnly) {
      where.isBestseller = true;
    }

    // Group filtering
    if (groupParam === "standalone") {
      where.groupId = null;
    } else if (groupParam !== "all") {
      // Find by id or slug
      const foundGroup = await prisma.productGroup.findFirst({
        where: { OR: [{ id: groupParam }, { slug: groupParam }] },
      });
      if (foundGroup) {
        where.groupId = foundGroup.id;
      }
    }

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.regularPrice = {};
      if (minPrice !== undefined) where.regularPrice.gte = minPrice;
      if (maxPrice !== undefined) where.regularPrice.lte = maxPrice;
    }

    // Stock status filter
    if (stockStatus === "in_stock") {
      where.availableStock = { gt: 0 };
    } else if (stockStatus === "out_of_stock") {
      where.availableStock = { lte: 0 };
    } else if (stockStatus === "low_stock") {
      where.availableStock = { gt: 0, lte: 5 };
    }

    // Text Search (case-insensitive for PostgreSQL & Neon)
    if (query.trim()) {
      const q = query.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { fabric: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { brand: { contains: q, mode: "insensitive" } },
        { tags: { contains: q, mode: "insensitive" } },
        {
          variants: {
            some: {
              OR: [
                { color: { contains: q, mode: "insensitive" } },
                { size: { contains: q, mode: "insensitive" } },
                { sku: { contains: q, mode: "insensitive" } },
              ],
            },
          },
        },
      ];
    }

    // Sorting
    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ createdAt: "desc" }];
    if (sort === "price_asc") {
      orderBy = [{ regularPrice: "asc" }];
    } else if (sort === "price_desc") {
      orderBy = [{ regularPrice: "desc" }];
    } else if (sort === "name") {
      orderBy = [{ name: "asc" }];
    } else if (sort === "featured") {
      orderBy = [{ isFeatured: "desc" }, { createdAt: "desc" }];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        group: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
        variants: {
          where: availableOnly ? { isAvailable: true } : {},
          orderBy: { size: "asc" },
        },
        reviews: {
          where: { isApproved: true, isHidden: false },
          select: { rating: true },
        },
      },
    });

    // Compute average rating and sanitize purchase costs for non-admin requests
    const sanitizedProducts = products.map((prod) => {
      const totalRatings = prod.reviews.reduce((acc, r) => acc + r.rating, 0);
      const avgRating = prod.reviews.length > 0 ? Number((totalRatings / prod.reviews.length).toFixed(1)) : 0;
      const reviewCount = prod.reviews.length;

      // Extract colors and sizes
      const colors = Array.from(new Set(prod.variants.map((v) => v.color).filter(Boolean)));
      const sizes = Array.from(new Set(prod.variants.map((v) => v.size).filter(Boolean)));

      if (admin) {
        return {
          ...prod,
          avgRating,
          reviewCount,
          colors,
          sizes,
        };
      }

      // Strip actualPurchaseCost for customers
      const { actualPurchaseCost: _hiddenCost, ...safeProduct } = prod;
      const safeVariants = prod.variants.map((v) => {
        const { actualPurchaseCost: _hiddenVarCost, ...safeV } = v;
        return safeV;
      });

      return {
        ...safeProduct,
        variants: safeVariants,
        avgRating,
        reviewCount,
        colors,
        sizes,
      };
    });

    return NextResponse.json({ products: sanitizedProducts });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching products";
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
      name,
      description,
      groupId,
      fabric,
      regularPrice,
      offerPrice,
      actualPurchaseCost,
      availableStock,
      sku,
      isAvailable,
      isFeatured,
      isBestseller,
      slideshowInterval,
      brand,
      tags,
      weight,
      images, // array of { url, alt, isPrimary, displayOrder }
      variants, // array of { sku, color, size, regularPrice, offerPrice, actualPurchaseCost, stockQuantity, isAvailable }
    } = body;

    // Strict validation (Section 6.2)
    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    }

    if (!description || !description.trim()) {
      return NextResponse.json({ error: "Product description is required" }, { status: 400 });
    }

    const parsedRegular = parseFloat(regularPrice);
    if (isNaN(parsedRegular) || parsedRegular <= 0) {
      return NextResponse.json({ error: "A valid selling price is required" }, { status: 400 });
    }

    const parsedOffer = offerPrice ? parseFloat(offerPrice) : null;
    if (parsedOffer !== null && parsedOffer > parsedRegular) {
      return NextResponse.json({ error: "Offer price cannot be greater than regular price" }, { status: 400 });
    }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ error: "At least one product image is required" }, { status: 400 });
    }

    const parsedPurchaseCost = actualPurchaseCost ? parseFloat(actualPurchaseCost) : 0;
    const parsedStock = availableStock ? parseInt(availableStock, 10) : 0;

    let baseSlug = slugify(name.trim());
    if (!baseSlug) baseSlug = `product-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Determine total stock from variants if variants provided
    let totalStock = parsedStock;
    if (variants && Array.isArray(variants) && variants.length > 0) {
      totalStock = variants.reduce(
        (acc: number, v: { stockQuantity?: number }) => acc + (parseInt(String(v.stockQuantity || 0), 10) || 0),
        0
      );
    }

    // Generate unique product SKU if not provided
    const productSku = sku && sku.trim() ? sku.trim() : `ZQ-${Date.now().toString(36).toUpperCase()}`;

    // Create product in atomic transaction
    const newProduct = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          name: name.trim(),
          slug: uniqueSlug,
          description: description.trim(),
          groupId: groupId && groupId !== "none" ? groupId : null,
          fabric: fabric ? fabric.trim() : null,
          regularPrice: parsedRegular,
          offerPrice: parsedOffer,
          actualPurchaseCost: parsedPurchaseCost,
          availableStock: totalStock,
          sku: productSku,
          isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
          isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : false,
          isBestseller: isBestseller !== undefined ? Boolean(isBestseller) : false,
          slideshowInterval: slideshowInterval !== undefined && slideshowInterval !== null ? parseInt(String(slideshowInterval), 10) : 3000,
          brand: brand ? brand.trim() : "ZARQAAN",
          tags: tags ? tags.trim() : null,
          weight: weight ? weight.trim() : null,
          images: {
            create: images.map((img: { url: string; alt?: string; isPrimary?: boolean; displayOrder?: number }, idx: number) => ({
              url: img.url,
              alt: img.alt || `${name} image ${idx + 1}`,
              isPrimary: img.isPrimary !== undefined ? img.isPrimary : idx === 0,
              displayOrder: img.displayOrder !== undefined ? img.displayOrder : idx,
            })),
          },
        },
      });

      // Handle variants
      if (variants && Array.isArray(variants) && variants.length > 0) {
        for (const [vIdx, v] of variants.entries()) {
          const varSku = v.sku && v.sku.trim() ? v.sku.trim() : `${created.sku}-V${vIdx + 1}`;
          const varQty = parseInt(String(v.stockQuantity || 0), 10) || 0;
          const varCost = v.actualPurchaseCost !== undefined ? parseFloat(v.actualPurchaseCost) : parsedPurchaseCost;

          const createdVariant = await tx.productVariant.create({
            data: {
              productId: created.id,
              sku: varSku,
              color: v.color || "Standard",
              size: v.size || "Free Size",
              actualPurchaseCost: varCost,
              regularPrice: v.regularPrice ? parseFloat(v.regularPrice) : parsedRegular,
              offerPrice: v.offerPrice ? parseFloat(v.offerPrice) : parsedOffer,
              stockQuantity: varQty,
              isAvailable: v.isAvailable !== undefined ? Boolean(v.isAvailable) : true,
              imageUrl: v.imageUrl || null,
            },
          });

          // Create inventory transaction for variant
          if (varQty > 0) {
            await tx.inventoryTransaction.create({
              data: {
                productId: created.id,
                variantId: createdVariant.id,
                type: "INITIAL_STOCK",
                quantityChange: varQty,
                previousStock: 0,
                newStock: varQty,
                unitCost: varCost,
                recordedBy: admin.username,
                notes: `Initial stock for variant ${createdVariant.sku}`,
              },
            });
          }
        }
      } else {
        // Standalone product without separate variants: record inventory transaction if stock > 0
        if (totalStock > 0) {
          await tx.inventoryTransaction.create({
            data: {
              productId: created.id,
              type: "INITIAL_STOCK",
              quantityChange: totalStock,
              previousStock: 0,
              newStock: totalStock,
              unitCost: parsedPurchaseCost,
              recordedBy: admin.username,
              notes: "Initial stock load for standalone product",
            },
          });
        }
      }

      return created;
    });

    await prisma.auditLog.create({
      data: {
        action: "CREATE_PRODUCT",
        targetType: "PRODUCT",
        targetId: newProduct.id,
        details: `Created product '${newProduct.name}' (SKU: ${newProduct.sku}) with ${totalStock} initial stock`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
