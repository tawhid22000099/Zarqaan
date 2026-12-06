import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const cloudinaryConfigured = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
        process.env.CLOUDINARY_API_KEY?.trim() &&
        process.env.CLOUDINARY_API_SECRET?.trim()
    );

    return NextResponse.json({
      ok: true,
      database: "connected",
      storage: cloudinaryConfigured ? "cloudinary" : "local",
      environment: process.env.VERCEL ? "vercel" : "node-vps",
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Database health check failed";
    return NextResponse.json(
      {
        ok: false,
        database: "disconnected",
        error: message,
      },
      { status: 500 }
    );
  }
}
