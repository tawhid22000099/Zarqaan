import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getAdminSession, COOKIE_ADMIN, COOKIE_SETTINGS, signAdminToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const {
      target, // 'ADMIN' or 'SETTINGS'
      currentUsername,
      currentPassword,
      newUsername,
      newPassword,
      confirmPassword,
    } = body;

    if (!target || !["ADMIN", "SETTINGS"].includes(target)) {
      return NextResponse.json({ error: "Invalid credential target specified" }, { status: 400 });
    }

    if (!currentUsername || !currentPassword) {
      return NextResponse.json({ error: "Current username and password are required" }, { status: 400 });
    }

    if (!newUsername || !newPassword) {
      return NextResponse.json({ error: "New username and password are required" }, { status: 400 });
    }

    if (newPassword.length < 4) {
      return NextResponse.json({ error: "New password must be at least 4 characters" }, { status: 400 });
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json({ error: "New password and confirmation do not match" }, { status: 400 });
    }

    // ---------------- CASE 1: CHANGE ADMIN LOGIN CREDENTIALS ----------------
    if (target === "ADMIN") {
      const adminRecord = await prisma.adminUser.findUnique({
        where: { username: currentUsername.trim() },
      });

      if (!adminRecord) {
        return NextResponse.json({ error: "Current admin username or password incorrect" }, { status: 401 });
      }

      const isMatch = await bcrypt.compare(currentPassword, adminRecord.passwordHash);
      if (!isMatch) {
        return NextResponse.json({ error: "Current admin username or password incorrect" }, { status: 401 });
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      const updatedAdmin = await prisma.adminUser.update({
        where: { id: adminRecord.id },
        data: {
          username: newUsername.trim(),
          passwordHash: newHash,
        },
      });

      await prisma.auditLog.create({
        data: {
          action: "CHANGE_ADMIN_CREDENTIALS",
          targetType: "AUTH",
          targetId: updatedAdmin.id,
          details: `Admin credentials changed from '${adminRecord.username}' to '${updatedAdmin.username}'`,
          performedBy: admin.username,
        },
      });

      // Issue refreshed admin token
      const newToken = await signAdminToken({
        userId: updatedAdmin.id,
        username: updatedAdmin.username,
        role: updatedAdmin.role,
      });

      const response = NextResponse.json({
        success: true,
        message: "Admin credentials updated successfully! Changes saved securely.",
        newUsername: updatedAdmin.username,
      });

      response.cookies.set(COOKIE_ADMIN, newToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });

      return response;
    }

    // ---------------- CASE 2: CHANGE SETTINGS GATE CREDENTIALS ----------------
    if (target === "SETTINGS") {
      const settingsRecord = await prisma.settingsCredential.findUnique({
        where: { username: currentUsername.trim() },
      });

      if (!settingsRecord) {
        return NextResponse.json({ error: "Current settings username or password incorrect" }, { status: 401 });
      }

      const isMatch = await bcrypt.compare(currentPassword, settingsRecord.passwordHash);
      if (!isMatch) {
        return NextResponse.json({ error: "Current settings username or password incorrect" }, { status: 401 });
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      const updatedSettings = await prisma.settingsCredential.update({
        where: { id: settingsRecord.id },
        data: {
          username: newUsername.trim(),
          passwordHash: newHash,
        },
      });

      await prisma.auditLog.create({
        data: {
          action: "CHANGE_SETTINGS_CREDENTIALS",
          targetType: "AUTH",
          targetId: updatedSettings.id,
          details: `Settings gate credentials changed from '${settingsRecord.username}' to '${updatedSettings.username}'`,
          performedBy: admin.username,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Settings credentials updated successfully! Independent from Admin credentials.",
        newUsername: updatedSettings.username,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error updating credentials";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
