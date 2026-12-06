import { NextRequest, NextResponse } from "next/server";
import { COOKIE_CUSTOMER, isHttpsRequest } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.set(COOKIE_CUSTOMER, "", {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
