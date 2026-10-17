import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession, getSettingsSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    const storeSettings = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });
    const helpSettings = await prisma.helpCentreSettings.findUnique({
      where: { id: "default" },
    });

    const settingsCredential = await prisma.settingsCredential.findFirst({
      select: {
        username: true,
        requireAdminPrompt: true,
        requireSettingsPrompt: true,
      },
    });

    return NextResponse.json({
      storeSettings,
      helpSettings,
      securitySettings: admin ? settingsCredential : null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error loading settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const {
      storeName,
      logoUrl,
      brandDescription,
      contactPhone,
      contactEmail,
      address,
      footerInfo,
      defaultShippingCharge,
      freeShippingThreshold,
      lowStockThreshold,
      shippingPolicy,
      returnPolicy,
      privacyPolicy,
      termsAndConditions,
      whatsappNumber,
      displayName,
      supportInstructions,
    } = body;

    // Update Store Settings
    const updatedStore = await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {
        storeName: storeName || undefined,
        logoUrl: logoUrl !== undefined ? logoUrl : undefined,
        brandDescription: brandDescription !== undefined ? brandDescription : undefined,
        contactPhone: contactPhone || undefined,
        contactEmail: contactEmail !== undefined ? contactEmail : undefined,
        address: address !== undefined ? address : undefined,
        footerInfo: footerInfo !== undefined ? footerInfo : undefined,
        defaultShippingCharge: defaultShippingCharge !== undefined ? parseFloat(defaultShippingCharge) : undefined,
        freeShippingThreshold: freeShippingThreshold !== undefined ? parseFloat(freeShippingThreshold) : undefined,
        lowStockThreshold: lowStockThreshold !== undefined ? parseInt(lowStockThreshold, 10) : undefined,
        shippingPolicy: shippingPolicy !== undefined ? shippingPolicy : undefined,
        returnPolicy: returnPolicy !== undefined ? returnPolicy : undefined,
        privacyPolicy: privacyPolicy !== undefined ? privacyPolicy : undefined,
        termsAndConditions: termsAndConditions !== undefined ? termsAndConditions : undefined,
      },
      create: {
        id: "default",
        storeName: storeName || "ZARQAAN",
        contactPhone: contactPhone || "8801700000000",
      },
    });

    // Update Help Centre Settings
    const updatedHelp = await prisma.helpCentreSettings.upsert({
      where: { id: "default" },
      update: {
        whatsappNumber: whatsappNumber || undefined,
        displayName: displayName || undefined,
        supportInstructions: supportInstructions !== undefined ? supportInstructions : undefined,
      },
      create: {
        id: "default",
        whatsappNumber: whatsappNumber || "8801700000000",
        displayName: displayName || "ZARQAAN Customer Concierge",
        supportInstructions: supportInstructions || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "UPDATE_SETTINGS",
        targetType: "SETTINGS",
        targetId: "default",
        details: `Updated store and help centre settings (WhatsApp: ${updatedHelp.whatsappNumber})`,
        performedBy: admin.username,
      },
    });

    return NextResponse.json({
      success: true,
      storeSettings: updatedStore,
      helpSettings: updatedHelp,
      message: "Settings updated successfully",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error saving settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
