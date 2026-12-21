import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "mza_adb_session";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 14; // 14 days

/** Default demo password; set ADMIN_PASSWORD in the environment to change it. */
export const DEFAULT_ADMIN_PASSWORD = "mza-admin";

export function usesDefaultPassword() {
  return !process.env.ADMIN_PASSWORD?.trim();
}

function adminPassword() {
  return process.env.ADMIN_PASSWORD?.trim() || DEFAULT_ADMIN_PASSWORD;
}

function secret() {
  return process.env.ADMIN_SECRET?.trim() || `mza-adb:${adminPassword()}`;
}

function sessionToken() {
  return createHmac("sha256", secret())
    .update("mza-adb-session-v1")
    .digest("hex");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function verifyPassword(input: unknown) {
  return typeof input === "string" && safeEqual(input, adminPassword());
}

export function isValidSession(value: string | undefined | null) {
  return typeof value === "string" && safeEqual(value, sessionToken());
}

/** Session value to store in the HTTP-only cookie after a successful login. */
export function issueSession() {
  return sessionToken();
}

/** True when the current request carries a valid admin cookie. */
export async function isAdminAuthed() {
  const store = await cookies();
  return isValidSession(store.get(ADMIN_COOKIE)?.value);
}
