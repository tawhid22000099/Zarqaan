import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signCustomerToken, COOKIE_CUSTOMER } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";

export async function POST(req: NextRequest) {
  try {
    const { phone, password } = await req.json();

    if (!phone || !password) {
      return NextResponse.json({ error: "Phone number and password are required" }, { status: 400 });
    }

    const cleanPhone = normalizePhone(phone);
    const customer = await prisma.customer.findUnique({
      where: { phone: cleanPhone },
    });

    if (!customer) {
      return NextResponse.json({ error: "ফোন নম্বর বা পাসওয়ার্ড ভুল হয়েছে" }, { status: 401 });
    }

    if (customer.isSuspended) {
      return NextResponse.json(
        { error: "আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত করা হয়েছে। সহায়তার জন্য হেল্প সেন্টারে যোগাযোগ করুন।" },
        { status: 403 }
      );
    }

    const isMatch = await bcrypt.compare(password, customer.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: "ফোন নম্বর বা পাসওয়ার্ড ভুল হয়েছে" }, { status: 401 });
    }

    const token = await signCustomerToken({
      customerId: customer.id,
      phone: customer.phone,
      fullName: customer.fullName || undefined,
    });

    const response = NextResponse.json({
      success: true,
      message: "লগইন সফল হয়েছে",
      customer: {
        id: customer.id,
        phone: customer.phone,
        fullName: customer.fullName,
        address: customer.address,
      },
    });

    response.cookies.set(COOKIE_CUSTOMER, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
