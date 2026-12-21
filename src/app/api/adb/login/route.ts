import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  hasAdminPassword,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400, headers: NO_STORE },
    );
  }

  let configured: boolean;
  let result: Awaited<ReturnType<typeof verifyAdminPassword>>;
  try {
    configured = await hasAdminPassword();
    if (configured) {
      result = await verifyAdminPassword(body?.password);
    } else {
      result = { ok: false };
    }
  } catch (error) {
    console.error("[adb] Could not read admin credential.", error);
    return NextResponse.json(
      {
        error: "Storage is temporarily unavailable. Please try again in a moment.",
      },
      { status: 503, headers: NO_STORE },
    );
  }

  if (!configured) {
    return NextResponse.json(
      {
        error: "No admin password has been set yet. Create one first.",
        code: "setup_required",
      },
      { status: 409, headers: NO_STORE },
    );
  }
  if (!result.ok) {
    // Small delay slows down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 350));
    return NextResponse.json(
      { error: "That password isn’t right. Please try again." },
      { status: 401, headers: NO_STORE },
    );
  }

  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
  response.cookies.set(ADMIN_COOKIE, result.token, adminCookieOptions());
  return response;
}
