import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signCustomerToken, COOKIE_CUSTOMER } from "@/lib/auth";
import { normalizePhone, isValidBDPhone } from "@/lib/format";

export async function POST(req: NextRequest) {
  try {
    const { phone, password, confirmPassword, fullName, address } = await req.json();

    if (!phone || !password) {
      return NextResponse.json({ error: "Phone number and password are required" }, { status: 400 });
    }

    const cleanPhone = normalizePhone(phone);
    if (!isValidBDPhone(cleanPhone)) {
      return NextResponse.json(
        { error: "দয়া করে একটি সঠিক বাংলাদেশি ফোন নম্বর প্রদান করুন (যেমনঃ 01712345678)" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে" },
        { status: 400 }
      );
    }

    if (confirmPassword && password !== confirmPassword) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না" },
        { status: 400 }
      );
    }

    // Check if phone already registered
    const existing = await prisma.customer.findUnique({
      where: { phone: cleanPhone },
    });

    if (existing) {
      return NextResponse.json(
        { error: "এই ফোন নম্বর দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা হয়েছে। দয়া করে লগইন করুন।" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const customer = await prisma.customer.create({
      data: {
        phone: cleanPhone,
        passwordHash,
        fullName: fullName ? fullName.trim() : null,
        address: address ? address.trim() : null,
      },
    });

    const token = await signCustomerToken({
      customerId: customer.id,
      phone: customer.phone,
      fullName: customer.fullName || undefined,
    });

    const response = NextResponse.json({
      success: true,
      message: "নিবন্ধন সফল হয়েছে",
      customer: {
        id: customer.id,
        phone: customer.phone,
        fullName: customer.fullName,
      },
    });

    response.cookies.set(COOKIE_CUSTOMER, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
