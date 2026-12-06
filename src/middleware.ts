import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const getAdminSecret = () =>
  new TextEncoder().encode(
    process.env.JWT_ADMIN_SECRET ||
      process.env.JWT_SECRET ||
      "zarqaan-super-secret-key-bangladesh-2026"
  );

const COOKIE_ADMIN = "zarqaan_admin_session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect all /admin routes
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(COOKIE_ADMIN)?.value;
    let isValidAdmin = false;

    if (token) {
      try {
        const { payload } = await jwtVerify(token, getAdminSecret());
        if (payload.type === "ADMIN") {
          isValidAdmin = true;
        }
      } catch {
        isValidAdmin = false;
      }
    }

    // If user is at /admin/login
    if (pathname === "/admin/login") {
      // Already authenticated admin should go straight to activities
      if (isValidAdmin) {
        return NextResponse.redirect(new URL("/admin/activities", request.url));
      }
      return NextResponse.next();
    }

    // All other /admin paths require valid admin session
    if (!isValidAdmin) {
      const loginUrl = new URL("/admin/login", request.url);
      if (pathname !== "/admin") {
        loginUrl.searchParams.set("from", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }

    // Root /admin redirects to /admin/activities
    if (pathname === "/admin") {
      return NextResponse.redirect(new URL("/admin/activities", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
