import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { isAdminAuthed } from "@/lib/admin-auth";
import { putUpload } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_BYTES = 5 * 1024 * 1024;

const TYPES: Record<string, { ext: string; matches: (b: Buffer) => boolean }> = {
  "image/png": {
    ext: "png",
    matches: (b) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  "image/jpeg": {
    ext: "jpg",
    matches: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  "image/webp": {
    ext: "webp",
    matches: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
  "image/gif": {
    ext: "gif",
    matches: (b) => b.length > 6 && b.toString("ascii", 0, 4) === "GIF8",
  },
  "image/avif": {
    ext: "avif",
    matches: (b) => b.length > 12 && b.toString("ascii", 4, 8) === "ftyp" && /avi[fs]/.test(b.toString("ascii", 8, 12)),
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
      { error: "Choose an image file to upload." },
      { status: 400, headers: NO_STORE },
    );
  }
  const type = TYPES[file.type];
  if (!type) {
    return NextResponse.json(
      { error: "Use a PNG, JPG, WebP, AVIF, or GIF image." },
      { status: 415, headers: NO_STORE },
    );
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Images must be between 1 byte and 5 MB." },
      { status: 413, headers: NO_STORE },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  // Trust the bytes, not just the browser-declared MIME type.
  if (!type.matches(bytes)) {
    return NextResponse.json(
      { error: "That file doesn’t look like a valid image." },
      { status: 415, headers: NO_STORE },
    );
  }

  try {
    // Stored in Postgres when DATABASE_URL is set, otherwise .data/uploads/.
    // Served back through the /uploads/[name] route handler.
    const name = `cover-${Date.now()}-${randomBytes(4).toString("hex")}.${type.ext}`;
    await putUpload(name, file.type, bytes);
    return NextResponse.json({ url: `/uploads/${name}` }, { headers: NO_STORE });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not store the uploaded image.",
      },
      { status: 500, headers: NO_STORE },
    );
  }
}
