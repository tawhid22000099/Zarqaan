import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCustomerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const customer = await getCustomerSession(req);
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!customer && !sessionId) {
      return NextResponse.json({ items: [] });
    }

    // Find cart by customerId or sessionId
    const cart = await prisma.cart.findFirst({
      where: customer ? { customerId: customer.customerId } : { sessionId: sessionId! },
      include: {
        items: true,
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ items: [] });
    }

    // Fetch live product & variant details
    const populatedItems = await Promise.all(
      cart.items.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          include: {
            images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }], take: 1 },
            variants: item.variantId ? { where: { id: item.variantId } } : false,
          },
        });

        if (!product) return null;

        const variant = product.variants && product.variants.length > 0 ? product.variants[0] : null;
        const effectivePrice = variant?.offerPrice || variant?.regularPrice || product.offerPrice || product.regularPrice;
        const regularPrice = variant?.regularPrice || product.regularPrice;
        const offerPrice = variant?.offerPrice || product.offerPrice;
        const currentStock = variant ? variant.stockQuantity : product.availableStock;
        const isAvailable = product.isAvailable && (variant ? variant.isAvailable && currentStock > 0 : currentStock > 0);

        return {
          id: item.id,
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          productImage: variant?.imageUrl || product.images[0]?.url || "/placeholder.jpg",
          variantId: variant?.id || null,
          color: variant?.color || null,
          size: variant?.size || null,
          sku: variant?.sku || product.sku,
          regularPrice,
          offerPrice,
          price: effectivePrice,
          quantity: item.quantity,
          availableStock: currentStock,
          isAvailable,
        };
      })
    );

    const validItems = populatedItems.filter(Boolean);
    return NextResponse.json({ items: validItems, cartId: cart.id });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error loading cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const customer = await getCustomerSession(req);
    const body = await req.json();
    const { productId, variantId, quantity = 1, sessionId, guestItems } = body;

    // 1. If syncing guest items upon login
    if (customer && guestItems && Array.isArray(guestItems) && guestItems.length > 0) {
      let customerCart = await prisma.cart.findFirst({
        where: { customerId: customer.customerId },
      });

      if (!customerCart) {
        customerCart = await prisma.cart.create({
          data: { customerId: customer.customerId },
        });
      }

      for (const gItem of guestItems) {
        const existingItem = await prisma.cartItem.findFirst({
          where: {
            cartId: customerCart.id,
            productId: gItem.productId,
            variantId: gItem.variantId || null,
          },
        });

        if (existingItem) {
          await prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: Math.min(existingItem.quantity + (gItem.quantity || 1), 10) },
          });
        } else {
          await prisma.cartItem.create({
            data: {
              cartId: customerCart.id,
              productId: gItem.productId,
              variantId: gItem.variantId || null,
              quantity: gItem.quantity || 1,
            },
          });
        }
      }

      return NextResponse.json({ success: true, message: "Cart synced with account" });
    }

    // 2. Normal Add to Cart
    if (!productId) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 });
    }

    const qty = Math.max(1, parseInt(String(quantity), 10) || 1);

    let cart;
    if (customer) {
      cart = await prisma.cart.findFirst({ where: { customerId: customer.customerId } });
      if (!cart) {
        cart = await prisma.cart.create({ data: { customerId: customer.customerId } });
      }
    } else if (sessionId) {
      cart = await prisma.cart.findFirst({ where: { sessionId } });
      if (!cart) {
        cart = await prisma.cart.create({ data: { sessionId } });
      }
    } else {
      return NextResponse.json({ error: "Session or authentication required" }, { status: 400 });
    }

    // Check if item already exists in this cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
      },
    });

    if (existingItem) {
      const updated = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + qty },
      });
      return NextResponse.json({ success: true, item: updated });
    }

    const newItem = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
        quantity: qty,
      },
    });

    return NextResponse.json({ success: true, item: newItem });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error adding to cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { itemId, quantity } = await req.json();
    if (!itemId) {
      return NextResponse.json({ error: "Item ID required" }, { status: 400 });
    }

    const qty = parseInt(String(quantity), 10);
    if (qty <= 0) {
      await prisma.cartItem.delete({ where: { id: itemId } });
      return NextResponse.json({ success: true, message: "Item removed" });
    }

    const updated = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: qty },
    });

    return NextResponse.json({ success: true, item: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error updating cart item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const itemId = searchParams.get("id");
    const cartId = searchParams.get("cartId");

    if (itemId) {
      await prisma.cartItem.delete({ where: { id: itemId } });
      return NextResponse.json({ success: true, message: "Item deleted" });
    }

    if (cartId) {
      await prisma.cartItem.deleteMany({ where: { cartId } });
      return NextResponse.json({ success: true, message: "Cart emptied" });
    }

    return NextResponse.json({ error: "No item or cart ID specified" }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error deleting cart item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
