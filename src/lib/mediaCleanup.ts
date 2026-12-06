import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import prisma from "@/lib/prisma";

const LOCAL_UPLOAD_PREFIX = "/uploads/";

/**
 * Checks whether a URL points to a managed upload (Cloudinary or local `/uploads/`).
 * Built-in static `/images/...` assets and external third-party URLs (like Unsplash) are ignored.
 */
export function isManagedUploadUrl(rawUrl: string | null | undefined): boolean {
  const url = (rawUrl || "").trim();
  if (!url) return false;
  if (url.startsWith("/images/")) return false;
  if (url.startsWith(LOCAL_UPLOAD_PREFIX)) return true;

  try {
    const parsed = new URL(url);
    return parsed.hostname === "res.cloudinary.com" && parsed.pathname.includes("/image/upload/");
  } catch {
    return false;
  }
}

/**
 * Extracts Cloudinary `public_id` (including folder path, without version or extension)
 * from a Cloudinary delivery URL.
 */
export function extractCloudinaryPublicId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname !== "res.cloudinary.com") return null;

    const uploadMarker = "/image/upload/";
    const idx = parsed.pathname.indexOf(uploadMarker);
    if (idx === -1) return null;

    const remainder = parsed.pathname.slice(idx + uploadMarker.length).replace(/^\/+/, "");
    if (!remainder) return null;

    const segments = remainder.split("/").filter(Boolean);
    if (segments.length === 0) return null;

    // Strip optional transformation segments before version (`v123456`) or folder/file.
    const versionIdx = segments.findIndex((seg) => /^v\d+$/.test(seg));
    let assetSegments: string[];
    if (versionIdx !== -1) {
      assetSegments = segments.slice(versionIdx + 1);
    } else {
      let startIdx = 0;
      while (
        startIdx < segments.length - 1 &&
        (segments[startIdx].includes(",") || /^[a-z]{1,3}_[^/]+$/i.test(segments[startIdx]))
      ) {
        startIdx++;
      }
      assetSegments = segments.slice(startIdx);
    }

    if (assetSegments.length === 0) return null;

    const joined = assetSegments.map((s) => decodeURIComponent(s)).join("/");
    // Remove only the trailing file extension on the final segment
    const publicId = joined.replace(/\.[^./]+$/, "");
    return publicId || null;
  } catch {
    return null;
  }
}

/**
 * Recursively collects all string values inside a JSON structure.
 */
export function collectJsonStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) {
      collectJsonStrings(item, out);
    }
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value)) {
      collectJsonStrings(v, out);
    }
  }
  return out;
}

/**
 * Safely parses `CustomerReview.mediaUrls` JSON into a list of strings.
 */
export function parseMediaUrlsJson(mediaUrlsJson: string | null | undefined): string[] {
  if (!mediaUrlsJson) return [];
  try {
    const parsed = JSON.parse(mediaUrlsJson);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  } catch {
    return [];
  }
}

/**
 * Collects all managed upload URLs from a StoreSettings row (logoUrl + JSON configs).
 */
export function extractUrlsFromStoreSettings(row: {
  logoUrl?: string | null;
  homepageConfig?: string | null;
  logo3DConfig?: string | null;
  deliveryConfig?: string | null;
} | null | undefined): string[] {
  if (!row) return [];
  const collected: string[] = [];
  if (row.logoUrl) collected.push(row.logoUrl.trim());

  for (const jsonCol of [row.homepageConfig, row.logo3DConfig, row.deliveryConfig]) {
    if (!jsonCol) continue;
    try {
      const parsed = JSON.parse(jsonCol);
      collectJsonStrings(parsed, collected);
    } catch {
      // ignore non-JSON
    }
  }

  return collected.filter((u) => isManagedUploadUrl(u));
}

/**
 * Checks if `url` is still referenced anywhere in the database so shared or order-history images are never broken.
 */
export async function isUrlReferencedInDb(rawUrl: string): Promise<boolean> {
  const url = rawUrl.trim();
  if (!url) return false;

  const [
    productImageMatch,
    variantMatch,
    groupMatch,
    orderItemMatch,
    reviewMatches,
    settingsRows,
  ] = await Promise.all([
    prisma.productImage.findFirst({ where: { url }, select: { id: true } }),
    prisma.productVariant.findFirst({ where: { imageUrl: url }, select: { id: true } }),
    prisma.productGroup.findFirst({ where: { coverImage: url }, select: { id: true } }),
    prisma.orderItem.findFirst({ where: { productImage: url }, select: { id: true } }),
    prisma.customerReview.findMany({
      where: { mediaUrls: { contains: url } },
      select: { mediaUrls: true },
    }),
    prisma.storeSettings.findMany({
      select: { logoUrl: true, homepageConfig: true, logo3DConfig: true, deliveryConfig: true },
    }),
  ]);

  if (productImageMatch || variantMatch || groupMatch || orderItemMatch) {
    return true;
  }

  for (const rev of reviewMatches) {
    const parsed = parseMediaUrlsJson(rev.mediaUrls);
    if (parsed.some((item) => item.trim() === url)) {
      return true;
    }
    if ((rev.mediaUrls || "").includes(url)) {
      return true;
    }
  }

  for (const row of settingsRows) {
    const settingsUrls = extractUrlsFromStoreSettings(row);
    if (settingsUrls.some((s) => s.trim() === url)) {
      return true;
    }
  }

  return false;
}

/**
 * Calls Cloudinary's Destroy API for the given `public_id` using signed SHA-1 params.
 */
async function destroyFromCloudinary(publicId: string): Promise<void> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    console.warn("[mediaCleanup] Skipping Cloudinary destroy: missing CLOUDINARY_* env vars.");
    return;
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  // Parameters must be sorted alphabetically for Cloudinary signature verification
  const paramsToSign = `invalidate=true&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

  const formData = new FormData();
  formData.append("public_id", publicId);
  formData.append("timestamp", timestamp);
  formData.append("invalidate", "true");
  formData.append("api_key", apiKey);
  formData.append("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error(`[mediaCleanup] Cloudinary destroy HTTP ${response.status} for "${publicId}": ${errText}`);
    return;
  }

  const payload = (await response.json().catch(() => ({}))) as { result?: string };
  if (payload.result && payload.result !== "ok" && payload.result !== "not found") {
    console.warn(`[mediaCleanup] Unexpected Cloudinary destroy result for "${publicId}":`, payload);
  }
}

/**
 * Deletes a local uploaded file under `public/uploads/` when not running on Vercel.
 * Prevents path traversal outside `public/uploads/`.
 */
async function deleteLocalUpload(localUrl: string): Promise<void> {
  if (process.env.VERCEL) return;

  const cleanRel = localUrl.split("?")[0].split("#")[0];
  if (!cleanRel.startsWith(LOCAL_UPLOAD_PREFIX)) return;

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const relativeFile = cleanRel.slice(LOCAL_UPLOAD_PREFIX.length);
  if (!relativeFile) return;

  const targetPath = path.resolve(uploadsRoot, relativeFile);
  if (!targetPath.startsWith(uploadsRoot + path.sep) && targetPath !== uploadsRoot) {
    console.warn("[mediaCleanup] Blocked path traversal attempt for local upload:", localUrl);
    return;
  }

  try {
    await fs.unlink(targetPath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") {
      console.error("[mediaCleanup] Failed deleting local file:", targetPath, err);
    }
  }
}

/**
 * Deletes a single media URL from Cloudinary or local `/uploads/` if no DB row still references it.
 * Fail-safe: logs errors without throwing so API responses never fail because of storage cleanup.
 */
export async function deleteMediaUrlIfUnreferenced(rawUrl: string | null | undefined): Promise<boolean> {
  try {
    const url = (rawUrl || "").trim();
    if (!isManagedUploadUrl(url)) return false;

    const stillReferenced = await isUrlReferencedInDb(url);
    if (stillReferenced) return false;

    if (url.startsWith(LOCAL_UPLOAD_PREFIX)) {
      await deleteLocalUpload(url);
      return true;
    }

    const publicId = extractCloudinaryPublicId(url);
    if (!publicId) return false;

    await destroyFromCloudinary(publicId);
    return true;
  } catch (err) {
    console.error("[mediaCleanup] Error cleaning up URL:", rawUrl, err);
    return false;
  }
}

/**
 * Deduplicates candidate media URLs and deletes any that are no longer referenced in PostgreSQL.
 */
export async function cleanupUnusedMediaUrls(urls: Array<string | null | undefined>): Promise<void> {
  const uniqueUrls = Array.from(
    new Set(
      urls
        .map((u) => (typeof u === "string" ? u.trim() : ""))
        .filter((u) => isManagedUploadUrl(u))
    )
  );

  if (uniqueUrls.length === 0) return;

  await Promise.allSettled(uniqueUrls.map((url) => deleteMediaUrlIfUnreferenced(url)));
}
