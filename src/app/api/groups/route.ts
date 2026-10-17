import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";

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

    const { name, description, coverImage, displayOrder, isActive } = await req.json();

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
