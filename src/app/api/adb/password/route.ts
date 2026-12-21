import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  changeAdminPassword,
  isAdminAuthed,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/** Change the admin password from inside the dashboard. */
export async function POST(request: Request) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json(
      { error: "Not signed in." },
      { status: 401, headers: NO_STORE },
    );
  }

  let body: { currentPassword?: unknown; newPassword?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400, headers: NO_STORE },
    );
  }

  let result: Awaited<ReturnType<typeof changeAdminPassword>>;
  try {
    result = await changeAdminPassword(
      body?.currentPassword,
      body?.newPassword,
    );
  } catch (error) {
    console.error("[adb] Could not change admin password.", error);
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
  // Changing the password rotates the session token; keep this browser signed in.
  response.cookies.set(ADMIN_COOKIE, result.token, adminCookieOptions());
  return response;
}
