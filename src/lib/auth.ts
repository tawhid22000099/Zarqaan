import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
const getAdminSecret = () =>
  new TextEncoder().encode(
    process.env.JWT_ADMIN_SECRET ||
      process.env.JWT_SECRET ||
      "zarqaan-super-secret-key-bangladesh-2026"
  );

const getSettingsSecret = () =>
  new TextEncoder().encode(
    process.env.JWT_SETTINGS_SECRET ||
      process.env.JWT_SECRET ||
      "zarqaan-super-secret-key-bangladesh-2026"
  );

const getCustomerSecret = () =>
  new TextEncoder().encode(
    process.env.JWT_CUSTOMER_SECRET ||
      process.env.JWT_SECRET ||
      "zarqaan-super-secret-key-bangladesh-2026"
  );

export const COOKIE_ADMIN = "zarqaan_admin_session";
export const COOKIE_SETTINGS = "zarqaan_settings_session";
export const COOKIE_CUSTOMER = "zarqaan_customer_session";

/**
 * Determines whether the incoming request arrived over HTTPS.
 * Returns true on Vercel / HTTPS reverse proxies (x-forwarded-proto: https),
 * and false on plain HTTP (local `next start` or unencrypted VPS IP access).
 */
export function isHttpsRequest(req?: NextRequest | Request): boolean {
  if (req) {
    const proto = req.headers.get("x-forwarded-proto");
    if (proto) {
      return proto.split(",")[0].trim().toLowerCase() === "https";
    }
    try {
      return new URL(req.url).protocol === "https:";
    } catch {
      // fallback below
    }
  }
  return process.env.VERCEL === "1";
}

export interface AdminPayload {
  userId: string;
  username: string;
  role: string;
}

export interface SettingsPayload {
  username: string;
  verifiedAt: number;
}

export interface CustomerPayload {
  customerId: string;
  phone: string;
  fullName?: string;
}

// ---------------- Admin JWT ----------------
export async function signAdminToken(payload: AdminPayload): Promise<string> {
  return await new SignJWT({ ...payload, type: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getAdminSecret());
}

export async function verifyAdminToken(token: string): Promise<AdminPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAdminSecret());
    if (payload.type !== "ADMIN") return null;
    return {
      userId: payload.userId as string,
      username: payload.username as string,
      role: payload.role as string,
    };
  } catch {
    return null;
  }
}

// ---------------- Settings JWT ----------------
export async function signSettingsToken(payload: SettingsPayload): Promise<string> {
  return await new SignJWT({ ...payload, type: "SETTINGS_AUTH" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(getSettingsSecret());
}

export async function verifySettingsToken(token: string): Promise<SettingsPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSettingsSecret());
    if (payload.type !== "SETTINGS_AUTH") return null;
    return {
      username: payload.username as string,
      verifiedAt: payload.verifiedAt as number,
    };
  } catch {
    return null;
  }
}

// ---------------- Customer JWT ----------------
export async function signCustomerToken(payload: CustomerPayload): Promise<string> {
  return await new SignJWT({ ...payload, type: "CUSTOMER" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getCustomerSecret());
}

export async function verifyCustomerToken(token: string): Promise<CustomerPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getCustomerSecret());
    if (payload.type !== "CUSTOMER") return null;
    return {
      customerId: payload.customerId as string,
      phone: payload.phone as string,
      fullName: payload.fullName as string | undefined,
    };
  } catch {
    return null;
  }
}

// ---------------- Server Route Helpers ----------------
export async function getAdminSession(req?: NextRequest): Promise<AdminPayload | null> {
  let token: string | undefined;
  if (req) {
    token = req.cookies.get(COOKIE_ADMIN)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(COOKIE_ADMIN)?.value;
  }
  if (!token) return null;
  return await verifyAdminToken(token);
}

export async function getSettingsSession(req?: NextRequest): Promise<SettingsPayload | null> {
  let token: string | undefined;
  if (req) {
    token = req.cookies.get(COOKIE_SETTINGS)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(COOKIE_SETTINGS)?.value;
  }
  if (!token) return null;
  return await verifySettingsToken(token);
}

export async function getCustomerSession(req?: NextRequest): Promise<CustomerPayload | null> {
  let token: string | undefined;
  if (req) {
    token = req.cookies.get(COOKIE_CUSTOMER)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(COOKIE_CUSTOMER)?.value;
  }
  if (!token) return null;
  return await verifyCustomerToken(token);
}
