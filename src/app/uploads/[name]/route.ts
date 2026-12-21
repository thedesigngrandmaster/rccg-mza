import { NextResponse } from "next/server";
import { getUpload } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

const SAFE_NAME = /^[a-z0-9][a-z0-9._-]{2,120}\.(png|jpe?g|webp|gif|avif)$/i;

/**
 * Serves admin-uploaded sermon cover images (Postgres bytea when DATABASE_URL
 * is set, otherwise .data/uploads/). Filenames are unique (timestamp +
 * random), so responses are immutable.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  if (!SAFE_NAME.test(name) || name.includes("..")) {
    return new NextResponse("Not found", { status: 404 });
  }
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const upload = await getUpload(name);
  if (!upload) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(upload.bytes), {
    headers: {
      "Content-Type": upload.contentType || TYPES[ext] || "application/octet-stream",
      "Content-Length": String(upload.bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
