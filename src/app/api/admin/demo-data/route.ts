import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { seedDefaultDemoData } from "@/lib/demoData";

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "অননুমোদিত প্রবেশাধিকার (Unauthorized)" }, { status: 401 });
    }

    const result = await seedDefaultDemoData(prisma);

    await prisma.auditLog.create({
      data: {
        action: "RESTORE_DEFAULT_DEMO_DATA",
        targetType: "PRODUCTS_AND_GROUPS",
        targetId: "DEMO_SEED",
        details: `Admin ${admin.username} restored default groups and demo apparel products`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "ডেমো ডেটা রিস্টোর করতে সমস্যা হয়েছে";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const groupsCount = await prisma.productGroup.count();
    const productsCount = await prisma.product.count();

    return NextResponse.json({
      groupsCount,
      productsCount,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
