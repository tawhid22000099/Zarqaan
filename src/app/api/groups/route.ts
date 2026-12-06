import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("all") === "true" && Boolean(admin);

    const groups = await prisma.productGroup.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return NextResponse.json({ groups });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching groups";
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

    // Support seeding default fashion categories as REAL database records
    if (body.seedDefaults) {
      const defaultCategories = [
        {
          name: "T-Shirts",
          description: "Wear Your Style - Premium combed cotton t-shirts",
          coverImage: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop",
          displayOrder: 1,
        },
        {
          name: "Hoodies",
          description: "Stay Warm & Stylish - Heavyweight luxury fleece hoodies",
          coverImage: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop",
          displayOrder: 2,
        },
        {
          name: "Caps",
          description: "Top Off Your Look - Minimalist street caps",
          coverImage: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop",
          displayOrder: 3,
        },
        {
          name: "Backpacks",
          description: "Carry Your World - Waterproof daily urban backpacks",
          coverImage: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop",
          displayOrder: 4,
        },
      ];

      const createdGroups = [];
      for (const item of defaultCategories) {
        const baseSlug = slugify(item.name);
        const existing = await prisma.productGroup.findFirst({
          where: { OR: [{ name: item.name }, { slug: baseSlug }] },
        });

        if (!existing) {
          const g = await prisma.productGroup.create({
            data: {
              name: item.name,
              slug: baseSlug,
              description: item.description,
              coverImage: item.coverImage,
              displayOrder: item.displayOrder,
              isActive: true,
            },
          });
          createdGroups.push(g);
        }
      }

      await prisma.auditLog.create({
        data: {
          action: "SEED_DEFAULT_GROUPS",
          targetType: "GROUP",
          targetId: "MULTIPLE",
          details: `Admin ${admin.username} seeded ${createdGroups.length} default fashion groups`,
          performedBy: admin.username,
        },
      });

      return NextResponse.json({
        success: true,
        message: `${createdGroups.length}টি ডিফল্ট গ্রুপ ডাটাবেজে তৈরি করা হয়েছে!`,
        createdGroups,
      });
    }

    const { name, description, coverImage, displayOrder, isActive } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Group name is required" }, { status: 400 });
    }

    const trimmedName = name.trim();
    let baseSlug = slugify(trimmedName);
    if (!baseSlug) baseSlug = `group-${Date.now()}`;

    // Ensure unique slug
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await prisma.productGroup.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const group = await prisma.productGroup.create({
      data: {
        name: trimmedName,
        slug: uniqueSlug,
        description: description ? description.trim() : null,
        coverImage: coverImage || null,
        displayOrder: displayOrder ? parseInt(displayOrder, 10) : 0,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "CREATE_GROUP",
        targetType: "GROUP",
        targetId: group.id,
        details: `Created group '${group.name}'`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, group });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create group";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
