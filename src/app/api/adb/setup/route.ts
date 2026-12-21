import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  setupAdminPassword,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * First-run setup: lets the first admin choose the Parish Studio password.
 * Refuses once a password exists (use /api/adb/password to change it later).
 */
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

  let result: Awaited<ReturnType<typeof setupAdminPassword>>;
  try {
    result = await setupAdminPassword(body?.password);
  } catch (error) {
    console.error("[adb] Could not save admin password.", error);
    return NextResponse.json(
      {
        error: "Storage is temporarily unavailable. Please try again in a moment.",
      },
      { status: 503, headers: NO_STORE },
    );
  }
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status, headers: NO_STORE },
    );
  }

  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
  response.cookies.set(ADMIN_COOKIE, result.token, adminCookieOptions());
  return response;
}
