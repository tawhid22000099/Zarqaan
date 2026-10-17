import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession, getSettingsSession } from "@/lib/auth";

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

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    const settingsAuth = await getSettingsSession(req);
    if (!admin || !settingsAuth) {
      return NextResponse.json({ error: "Settings authentication gate required" }, { status: 401 });
    }

    const body = await req.json();
    const { actionType, reportingPeriod, reason, requireAdminPrompt, requireSettingsPrompt } = body;

    // Toggle security prompt requirements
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

    // Report cleanup / archive
    if (actionType === "ARCHIVE_REPORT" || actionType === "CLEANUP_REPORT") {
      if (!reportingPeriod) {
        return NextResponse.json({ error: "Reporting period is required" }, { status: 400 });
      }

      // Record cleanup history entry
      const cleanup = await prisma.reportCleanupHistory.create({
        data: {
          reportingPeriod,
          recordsAffected: 0,
          actionType: actionType,
          reason: reason || "Routine maintenance and audit archive",
          performedBy: admin.username,
        },
      });

      // Audit log
      await prisma.auditLog.create({
        data: {
          action: actionType,
          targetType: "REPORT",
          targetId: cleanup.id,
          details: `Report for period '${reportingPeriod}' was archived/cleaned up. Underlying transactional orders and financial records preserved. Reason: ${reason || "N/A"}`,
          performedBy: admin.username,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Report archive for '${reportingPeriod}' completed successfully. Core transaction records remain intact.`,
        cleanup,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error executing maintenance action";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
