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
  pdf: "application/pdf",
  epub: "application/epub+zip",
};

const SAFE_NAME = /^[a-z0-9][a-z0-9._-]{2,120}\.(png|jpe?g|webp|gif|avif|pdf|epub)$/i;

/**
 * Serves admin-uploaded cover images (plus any legacy PDF/EPUB uploads) from
 * the active storage driver. Filenames are unique, so responses are immutable.
 * Add `?download=My%20File.pdf` to send the file as an attachment.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  if (!SAFE_NAME.test(name) || name.includes("..")) {
    return new NextResponse("Not found", { status: 404 });
  }
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const upload = await getUpload(name);
  if (!upload) return new NextResponse("Not found", { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": upload.contentType || TYPES[ext] || "application/octet-stream",
    "Content-Length": String(upload.bytes.byteLength),
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };

  const download = new URL(request.url).searchParams.get("download");
  if (download) {
    const safe = download
      .replace(/[\r\n"\\/]/g, " ")
      .replace(/[^\w .()-]/g, "")
      .trim()
      .slice(0, 120);
    const hasExt = /\.[a-z0-9]{2,5}$/i.test(safe);
    const filename = `${safe || "download"}${hasExt ? "" : `.${ext}`}`;
    headers["Content-Disposition"] =
      `attachment; filename="${filename.replace(/[^\x20-\x7e]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
  }

  return new NextResponse(new Uint8Array(upload.bytes), { headers });
}
