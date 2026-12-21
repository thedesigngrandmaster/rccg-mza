import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { readAdminAuth, writeAdminAuth } from "./content";

export const ADMIN_COOKIE = "mza_adb_session";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 14; // 14 days

const KEY_LENGTH = 64;

/** No default or hardcoded password: the first visitor sets it in /adb. */
export function passwordPolicyError(password: unknown): string | null {
  if (typeof password !== "string" || password.length < 8) {
    return "Use at least 8 characters.";
  }
  if (password.length > 200) return "That password is too long.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Include at least one letter and one number.";
  }
  return null;
}

/** scrypt hash with a random salt: `scrypt$<saltHex>$<hashHex>`. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password.normalize("NFKC"), salt, KEY_LENGTH, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  try {
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    const actual = scryptSync(password.normalize("NFKC"), salt, expected.length, {
      N: 16384,
      r: 8,
      p: 1,
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/**
 * Session cookie value. Signed with ADMIN_SECRET when provided, otherwise
 * with the stored password hash — so changing the password automatically
 * signs out every other session.
 */
function sessionToken(hash: string) {
  const secret = process.env.ADMIN_SECRET?.trim() || hash;
  return createHmac("sha256", secret)
    .update(`mza-adb-session-v1:${hash}`)
    .digest("hex");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure:
      process.env.COOKIE_SECURE === "true" || process.env.VERCEL === "1",
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  };
}

export async function hasAdminPassword(): Promise<boolean> {
  return (await readAdminAuth()) !== null;
}

export async function verifyAdminPassword(
  input: unknown,
): Promise<{ ok: true; token: string } | { ok: false }> {
  if (typeof input !== "string" || !input) return { ok: false };
  const record = await readAdminAuth();
  if (!record) return { ok: false };
  if (!verifyPasswordHash(input, record.hash)) return { ok: false };
  return { ok: true, token: sessionToken(record.hash) };
}

export type AuthResult =
  | { ok: true; token: string }
  | { ok: false; error: string; status: number };

/** First-run setup: only possible while no password has been configured. */
export async function setupAdminPassword(password: unknown): Promise<AuthResult> {
  const existing = await readAdminAuth();
  if (existing) {
    return {
      ok: false,
      error: "An admin password is already set. Sign in to change it.",
      status: 409,
    };
  }
  const policy = passwordPolicyError(password);
  if (policy) return { ok: false, error: policy, status: 400 };
  try {
    const hash = hashPassword(password as string);
    await writeAdminAuth(hash);
    return { ok: true, token: sessionToken(hash) };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not save the password. Storage is not ready.",
      status: 500,
    };
  }
}

/** Change the password from inside the dashboard. */
export async function changeAdminPassword(
  currentPassword: unknown,
  newPassword: unknown,
): Promise<AuthResult> {
  const record = await readAdminAuth();
  if (!record) {
    return { ok: false, error: "No admin password is set yet.", status: 409 };
  }
  if (
    typeof currentPassword !== "string" ||
    !verifyPasswordHash(currentPassword, record.hash)
  ) {
    return {
      ok: false,
      error: "Your current password is incorrect.",
      status: 401,
    };
  }
  const policy = passwordPolicyError(newPassword);
  if (policy) return { ok: false, error: policy, status: 400 };
  if (currentPassword === newPassword) {
    return {
      ok: false,
      error: "Choose a password different from your current one.",
      status: 400,
    };
  }
  try {
    const hash = hashPassword(newPassword as string);
    await writeAdminAuth(hash);
    return { ok: true, token: sessionToken(hash) };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not save the new password. Storage is not ready.",
      status: 500,
    };
  }
}

export function isValidSession(
  value: string | undefined | null,
  hash: string,
) {
  return typeof value === "string" && safeEqual(value, sessionToken(hash));
}

/** True when the current request carries a valid admin cookie. */
export async function isAdminAuthed(): Promise<boolean> {
  try {
    const record = await readAdminAuth();
    if (!record) return false;
    const store = await cookies();
    return isValidSession(store.get(ADMIN_COOKIE)?.value, record.hash);
  } catch (error) {
    // Treat an unreachable credential store as "not signed in".
    console.error("[auth] Could not verify admin session.", error);
    return false;
  }
}
