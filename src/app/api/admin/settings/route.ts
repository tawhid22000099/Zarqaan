import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getAdminSession, getSettingsSession } from "@/lib/auth";
import { cleanupUnusedMediaUrls, extractUrlsFromStoreSettings } from "@/lib/mediaCleanup";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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

    const settingsSession = admin ? await getSettingsSession(req) : null;
    const settingsUnlocked = Boolean(
      admin &&
        (settingsSession ||
          (settingsCredential && settingsCredential.requireSettingsPrompt === false))
    );

    return NextResponse.json({
      storeSettings,
      helpSettings,
      securitySettings: admin ? settingsCredential : null,
      settingsUnlocked,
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
      homepageConfig,
      logo3DConfig,
      deliveryConfig,
    } = body;

    const previousStore = await prisma.storeSettings.findUnique({
      where: { id: "default" },
      select: { logoUrl: true, homepageConfig: true, logo3DConfig: true, deliveryConfig: true },
    });
    const oldSettingsUrls = extractUrlsFromStoreSettings(previousStore);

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
        homepageConfig: homepageConfig !== undefined ? (typeof homepageConfig === "object" ? JSON.stringify(homepageConfig) : String(homepageConfig)) : undefined,
        logo3DConfig: logo3DConfig !== undefined ? (typeof logo3DConfig === "object" ? JSON.stringify(logo3DConfig) : String(logo3DConfig)) : undefined,
        deliveryConfig: deliveryConfig !== undefined ? (typeof deliveryConfig === "object" ? JSON.stringify(deliveryConfig) : String(deliveryConfig)) : undefined,
      },
      create: {
        id: "default",
        storeName: storeName || "ZARQAAN",
        contactPhone: contactPhone || "8801700000000",
        homepageConfig: homepageConfig !== undefined ? (typeof homepageConfig === "object" ? JSON.stringify(homepageConfig) : String(homepageConfig)) : null,
        logo3DConfig: logo3DConfig !== undefined ? (typeof logo3DConfig === "object" ? JSON.stringify(logo3DConfig) : String(logo3DConfig)) : null,
        deliveryConfig: deliveryConfig !== undefined ? (typeof deliveryConfig === "object" ? JSON.stringify(deliveryConfig) : String(deliveryConfig)) : null,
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

    const newSettingsUrls = new Set(extractUrlsFromStoreSettings(updatedStore));
    const removedSettingsUrls = oldSettingsUrls.filter((u) => !newSettingsUrls.has(u));
    if (removedSettingsUrls.length > 0) {
      await cleanupUnusedMediaUrls(removedSettingsUrls);
    }

    // Revalidate frontend pages immediately so changes reflect everywhere
    try {
      revalidatePath("/", "layout");
      revalidatePath("/");
      revalidatePath("/cart");
      revalidatePath("/checkout");
      revalidatePath("/shipping-policy");
      revalidatePath("/products");
    } catch {
      // ignore
    }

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
