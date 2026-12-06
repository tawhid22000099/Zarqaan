import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { cleanupUnusedMediaUrls } from "@/lib/mediaCleanup";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

async function uploadToCloudinary(
  file: File,
  cloudName: string,
  apiKey: string,
  apiSecret: string
): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "zarqaan";
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(signaturePayload).digest("hex");

  const arrayBuffer = await file.arrayBuffer();
  const blob = new Blob([arrayBuffer], { type: file.type || "image/jpeg" });

  const cloudForm = new FormData();
  cloudForm.append("file", blob, file.name || "image.jpg");
  cloudForm.append("api_key", apiKey);
  cloudForm.append("timestamp", String(timestamp));
  cloudForm.append("folder", folder);
  cloudForm.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: cloudForm,
  });

  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || `Cloudinary upload failed (${res.status})`);
  }

  return String(data.secure_url);
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/jpg"];
    for (const file of files) {
      const isAllowedExt = /\.(png|jpe?g|webp|avif)$/i.test(file.name || "");
      if (!allowedTypes.includes(file.type) && !isAllowedExt) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.name}. Allowed: JPG, PNG, WEBP, AVIF.` },
          { status: 400 }
        );
      }

      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: `File too large: ${file.name}. Max size is 10MB.` },
          { status: 400 }
        );
      }
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (cloudName && apiKey && apiSecret) {
      const savedUrls: string[] = [];
      for (const file of files) {
        const secureUrl = await uploadToCloudinary(file, cloudName, apiKey, apiSecret);
        savedUrls.push(secureUrl);
      }
      return NextResponse.json({ urls: savedUrls, success: true, storage: "cloudinary" });
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are required for image uploads on Vercel.",
        },
        { status: 400 }
      );
    }

    // Local development fallback when Cloudinary credentials are not set
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const savedUrls: string[] = [];
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const ext = path.extname(file.name) || ".jpg";
      const uniqueFilename = `zarqaan_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`;
      const filePath = path.join(uploadsDir, uniqueFilename);

      fs.writeFileSync(filePath, buffer);
      savedUrls.push(`/uploads/${uniqueFilename}`);
    }

    return NextResponse.json({ urls: savedUrls, success: true, storage: "local" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const reqUrl = new URL(req.url);
    const queryUrl = reqUrl.searchParams.get("url");

    const urls: string[] = [];
    if (queryUrl) {
      urls.push(queryUrl);
    } else {
      const body = (await req.json().catch(() => ({}))) as {
        url?: unknown;
        urls?: unknown;
      };
      if (typeof body.url === "string") urls.push(body.url);
      if (Array.isArray(body.urls)) {
        for (const u of body.urls) {
          if (typeof u === "string") urls.push(u);
        }
      }
    }

    if (urls.length === 0) {
      return NextResponse.json({ error: "No URL provided for cleanup." }, { status: 400 });
    }

    await cleanupUnusedMediaUrls(urls);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to clean up media.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
