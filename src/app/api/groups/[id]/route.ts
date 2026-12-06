import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { cleanupUnusedMediaUrls } from "@/lib/mediaCleanup";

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
    const { name, description, coverImage, displayOrder, isActive } = await req.json();

    const existing = await prisma.productGroup.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const updated = await prisma.productGroup.update({
      where: { id },
      data: {
        name: name ? name.trim() : existing.name,
        description: description !== undefined ? description : existing.description,
        coverImage: coverImage !== undefined ? coverImage : existing.coverImage,
        displayOrder: displayOrder !== undefined ? parseInt(displayOrder, 10) : existing.displayOrder,
        isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "UPDATE_GROUP",
        targetType: "GROUP",
        targetId: id,
        details: `Updated group '${updated.name}'`,
        performedBy: admin.username,
      },
    });

    if (existing.coverImage && existing.coverImage !== updated.coverImage) {
      await cleanupUnusedMediaUrls([existing.coverImage]);
    }

    return NextResponse.json({ success: true, group: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update group";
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
    const group = await prisma.productGroup.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    // Check if group has products
    if (group._count.products > 0) {
      // Instead of failing or deleting products, convert them to standalone products or prevent deletion
      await prisma.product.updateMany({
        where: { groupId: id },
        data: { groupId: null },
      });
    }

    await prisma.productGroup.delete({
      where: { id },
    });

    if (group.coverImage) {
      await cleanupUnusedMediaUrls([group.coverImage]);
    }

    await prisma.auditLog.create({
      data: {
        action: "DELETE_GROUP",
        targetType: "GROUP",
        targetId: id,
        details: `Deleted group '${group.name}'. ${group._count.products} products moved to standalone.`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Group '${group.name}' deleted safely. Products preserved as standalone.`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete group";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
