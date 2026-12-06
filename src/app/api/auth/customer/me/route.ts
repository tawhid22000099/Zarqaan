import { NextRequest, NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  const session = await getCustomerSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const customer = await prisma.customer.findUnique({
    where: { id: session.customerId },
    select: {
      id: true,
      phone: true,
      fullName: true,
      address: true,
      altPhone: true,
      isSuspended: true,
      createdAt: true,
      orders: {
        select: {
          id: true,
          orderNumber: true,
          status: true,
          customerFacingStatus: true,
          totalAmount: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!customer || customer.isSuspended) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({ authenticated: true, customer });
}

export async function PUT(req: NextRequest) {
  const session = await getCustomerSession(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { fullName, address, altPhone } = await req.json();

    const updated = await prisma.customer.update({
      where: { id: session.customerId },
      data: {
        fullName: fullName ? fullName.trim() : undefined,
        address: address ? address.trim() : undefined,
        altPhone: altPhone ? altPhone.trim() : undefined,
      },
      select: {
        id: true,
        phone: true,
        fullName: true,
        address: true,
        altPhone: true,
      },
    });

    return NextResponse.json({ success: true, customer: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
