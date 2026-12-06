import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { cleanupUnusedMediaUrls, parseMediaUrlsJson } from "@/lib/mediaCleanup";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const auditLogs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    const cleanupHistory = await prisma.reportCleanupHistory.findMany({
      orderBy: { createdAt: "desc" },
    });

    const credentialSetting = await prisma.settingsCredential.findFirst({
      select: {
        requireAdminPrompt: true,
        requireSettingsPrompt: true,
      },
    });

    return NextResponse.json({
      auditLogs,
      cleanupHistory,
      securityToggles: credentialSetting,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching history";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

interface ActionPayload {
  actionType?: string;
  id?: string;
  reportingPeriod?: string;
  reason?: string;
  month?: string | number;
  year?: string | number;
  requireAdminPrompt?: boolean;
  requireSettingsPrompt?: boolean;
}

async function handleAction(req: NextRequest, body: ActionPayload) {
  const admin = await getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  const {
    actionType,
    id,
    reportingPeriod,
    reason,
    month,
    year,
    requireAdminPrompt,
    requireSettingsPrompt,
  } = body;

  // 1. Toggle security prompt requirements
  if (actionType === "UPDATE_SECURITY_PROMPT") {
    const updated = await prisma.settingsCredential.updateMany({
      data: {
        requireAdminPrompt: requireAdminPrompt !== undefined ? Boolean(requireAdminPrompt) : undefined,
        requireSettingsPrompt: requireSettingsPrompt !== undefined ? Boolean(requireSettingsPrompt) : undefined,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "SECURITY_SETTING_CHANGED",
        targetType: "SETTINGS",
        details: `Security prompt toggles updated: requireAdminPrompt=${requireAdminPrompt}, requireSettingsPrompt=${requireSettingsPrompt}`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, message: "Security prompt settings updated", updated });
  }

  // 2. Report cleanup / archive
  if (actionType === "ARCHIVE_REPORT" || actionType === "CLEANUP_REPORT") {
    if (!reportingPeriod) {
      return NextResponse.json({ error: "Reporting period is required" }, { status: 400 });
    }

    const cleanup = await prisma.reportCleanupHistory.create({
      data: {
        reportingPeriod,
        recordsAffected: 0,
        actionType: actionType,
        reason: reason || "Routine maintenance and audit archive",
        performedBy: admin.username,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: actionType,
        targetType: "REPORT",
        targetId: cleanup.id,
        details: `Report for period '${reportingPeriod}' was archived/cleaned up. Reason: ${reason || "N/A"}`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Report archive for '${reportingPeriod}' completed successfully.`,
      cleanup,
    });
  }

  // 3. Delete single cleanup history item
  if (actionType === "DELETE_CLEANUP_ITEM") {
    if (!id) {
      return NextResponse.json({ error: "Record ID is required" }, { status: 400 });
    }

    const existing = await prisma.reportCleanupHistory.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    await prisma.reportCleanupHistory.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: "DELETE_CLEANUP_RECORD",
        targetType: "REPORT",
        targetId: id,
        details: `Cleanup record for period '${existing.reportingPeriod}' was permanently deleted.`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({ success: true, message: "ক্লিনআপ হিস্ট্রি রেকর্ড মুছে ফেলা হয়েছে।" });
  }

  // 4. Delete monthly orders & transaction records (Wipe test orders / reset month)
  if (actionType === "DELETE_MONTHLY_ORDERS") {
    const m = parseInt(String(month), 10);
    const y = parseInt(String(year), 10);

    if (isNaN(m) || isNaN(y) || m < 1 || m > 12) {
      return NextResponse.json({ error: "সঠিক মাস ও বছর নির্বাচন করুন" }, { status: 400 });
    }

    const startDate = new Date(y, m - 1, 1, 0, 0, 0, 0);
    const endDate = new Date(y, m, 0, 23, 59, 59, 999);

    const matchingOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        id: true,
        orderNumber: true,
        items: { select: { productImage: true } },
        reviews: { select: { mediaUrls: true } },
      },
    });

    const orderIds = matchingOrders.map((o) => o.id);
    const deletedCount = orderIds.length;
    const candidateMediaUrls = matchingOrders.flatMap((o) => [
      ...o.items.map((i) => i.productImage),
      ...o.reviews.flatMap((r) => parseMediaUrlsJson(r.mediaUrls)),
    ]);

    if (orderIds.length > 0) {
      // Clean up linked transactions
      await prisma.inventoryTransaction.deleteMany({
        where: { orderId: { in: orderIds } },
      });
      // Clean up linked reviews
      await prisma.customerReview.deleteMany({
        where: { orderId: { in: orderIds } },
      });
      // Cascade delete orders (order items and order status histories will cascade)
      await prisma.order.deleteMany({
        where: { id: { in: orderIds } },
      });

      await cleanupUnusedMediaUrls(candidateMediaUrls);
    }

    await prisma.auditLog.create({
      data: {
        action: "DELETE_MONTHLY_ORDERS",
        targetType: "ORDER",
        details: `${y} সালের ${m} নম্বর মাসের ${deletedCount} টি অর্ডার ও বিক্রয় ডাটা সফলভাবে ডিলিট করা হয়েছে। Reason: ${reason || "User requested cleanup"}`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({
      success: true,
      deletedCount,
      message: `${y} সালের ${m} নম্বর মাসের মোট ${deletedCount} টি অর্ডার ডাটা সফলভাবে ডিলিট করা হয়েছে।`,
    });
  }

  // 5. Delete monthly cleanup records
  if (actionType === "DELETE_MONTHLY_HISTORY") {
    const m = parseInt(String(month), 10);
    const y = parseInt(String(year), 10);

    if (isNaN(m) || isNaN(y) || m < 1 || m > 12) {
      return NextResponse.json({ error: "সঠিক মাস ও বছর নির্বাচন করুন" }, { status: 400 });
    }

    const startDate = new Date(y, m - 1, 1, 0, 0, 0, 0);
    const endDate = new Date(y, m, 0, 23, 59, 59, 999);

    const deleted = await prisma.reportCleanupHistory.deleteMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "DELETE_MONTHLY_HISTORY",
        targetType: "REPORT",
        details: `${y} সালের ${m} নম্বর মাসের ${deleted.count} টি আর্কাইভ হিস্ট্রি রেকর্ড ডিলিট করা হয়েছে।`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({
      success: true,
      deletedCount: deleted.count,
      message: `${y} সালের ${m} নম্বর মাসের ${deleted.count} টি ক্লিনআপ হিস্ট্রি সফলভাবে ডিলিট করা হয়েছে।`,
    });
  }

  // 6. Clear audit logs
  if (actionType === "CLEAR_AUDIT_LOGS") {
    await prisma.auditLog.deleteMany({});
    await prisma.auditLog.create({
      data: {
        action: "AUDIT_LOGS_CLEARED",
        targetType: "LOGS",
        details: "Audit logs were reset by administrator.",
        performedBy: admin.username,
      },
    });
    return NextResponse.json({ success: true, message: "অডিট লগ সফলভাবে পরিষ্কার করা হয়েছে।" });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    return await handleAction(req, body);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error executing maintenance action";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    let body: ActionPayload = {};
    try {
      body = await req.json();
    } catch {
      const { searchParams } = new URL(req.url);
      body = {
        actionType: searchParams.get("actionType") || undefined,
        id: searchParams.get("id") || undefined,
        month: searchParams.get("month") || undefined,
        year: searchParams.get("year") || undefined,
        reason: searchParams.get("reason") || undefined,
      };
    }
    return await handleAction(req, body);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error executing delete action";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
