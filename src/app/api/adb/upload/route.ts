import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { isAdminAuthed } from "@/lib/admin-auth";
import { putUpload } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
// Both stay under Vercel's serverless request-body limit (~4.5 MB).
const IMAGE_MAX = 4 * 1024 * 1024;
const BOOK_MAX = 4 * 1024 * 1024;

interface FileType {
  ext: string;
  prefix: string;
  max: number;
  matches: (b: Buffer) => boolean;
}

const TYPES: Record<string, FileType> = {
  "image/png": {
    ext: "png",
    prefix: "cover",
    max: IMAGE_MAX,
    matches: (b) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  "image/jpeg": {
    ext: "jpg",
    prefix: "cover",
    max: IMAGE_MAX,
    matches: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  "image/webp": {
    ext: "webp",
    prefix: "cover",
    max: IMAGE_MAX,
    matches: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
  "image/gif": {
    ext: "gif",
    prefix: "cover",
    max: IMAGE_MAX,
    matches: (b) => b.length > 6 && b.toString("ascii", 0, 4) === "GIF8",
  },
  "image/avif": {
    ext: "avif",
    prefix: "cover",
    max: IMAGE_MAX,
    matches: (b) => b.length > 12 && b.toString("ascii", 4, 8) === "ftyp" && /avi[fs]/.test(b.toString("ascii", 8, 12)),
  },
  "application/pdf": {
    ext: "pdf",
    prefix: "book",
    max: BOOK_MAX,
    matches: (b) => b.length > 8 && b.toString("ascii", 0, 5) === "%PDF-",
  },
  "application/epub+zip": {
    ext: "epub",
    prefix: "book",
    max: BOOK_MAX,
    // EPUB is a ZIP container; require the ZIP signature.
    matches: (b) => b.length > 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04,
  },
};

export async function POST(request: Request) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json(
      { error: "Not signed in." },
      { status: 401, headers: NO_STORE },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload." },
      { status: 400, headers: NO_STORE },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Choose a file to upload." },
      { status: 400, headers: NO_STORE },
    );
  }
  const type = TYPES[file.type];
  if (!type) {
    return NextResponse.json(
      {
        error:
          "Unsupported file type. Use a PNG, JPG, WebP, AVIF or GIF image, or a PDF or EPUB book.",
      },
      { status: 415, headers: NO_STORE },
    );
  }
  if (file.size === 0 || file.size > type.max) {
    const mb = Math.round(type.max / (1024 * 1024));
    return NextResponse.json(
      { error: `That file is too large. The limit is ${mb} MB.` },
      { status: 413, headers: NO_STORE },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  // Trust the bytes, not just the browser-declared MIME type.
  if (!type.matches(bytes)) {
    return NextResponse.json(
      { error: "That file doesn’t look like a valid image or book file." },
      { status: 415, headers: NO_STORE },
    );
  }

  try {
    // Stored in Postgres or Vercel Blob when configured, otherwise .data/uploads.
    // Served back through the /uploads/[name] route handler.
    const name = `${type.prefix}-${Date.now()}-${randomBytes(4).toString("hex")}.${type.ext}`;
    await putUpload(name, file.type, bytes);
    return NextResponse.json(
      {
        url: `/uploads/${name}`,
        fileName: file.name || name,
        size: file.size,
        mime: file.type,
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not store the uploaded file.",
      },
      { status: 500, headers: NO_STORE },
    );
  }
}
