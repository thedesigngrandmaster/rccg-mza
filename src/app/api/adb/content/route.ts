import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthed } from "@/lib/admin-auth";
import { readContentStrict, writeContent } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  if (!(await isAdminAuthed())) {
    return NextResponse.json(
      { error: "Not signed in." },
      { status: 401, headers: NO_STORE },
    );
  }
  try {
    const content = await readContentStrict();
    return NextResponse.json({ content }, { headers: NO_STORE });
  } catch (error) {
    console.error("[adb] Could not read content.", error);
    return NextResponse.json(
      { error: "Storage is temporarily unavailable. Please try again." },
      { status: 503, headers: NO_STORE },
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json(
      { error: "Not signed in." },
      { status: 401, headers: NO_STORE },
    );
  }

  let body: { content?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!body?.content) {
    return NextResponse.json(
      { error: "Missing content." },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const before = await readContentStrict();
    const saved = await writeContent(body.content as never);

    // Refresh statically rendered pages + the sitemap so edits go live on the
    // next request. Removed or renamed sermon slugs are purged explicitly.
    // (Sermon detail pages are request-rendered, so they are always fresh.)
    revalidatePath("/", "layout");
    for (const old of before.sermons) {
      if (!saved.sermons.some((s) => s.slug === old.slug)) {
        revalidatePath(`/sermons/${old.slug}`, "page");
      }
    }
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ content: saved }, { headers: NO_STORE });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not save the changes.",
      },
      { status: 400, headers: NO_STORE },
    );
  }
}
