import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "ctc_admin_session";

/**
 * In production, ADMIN_ACCESS_TOKEN MUST be set in environment variables.
 * In local development/test, a deterministic local token allows end-to-end MVP testing.
 */
export function getExpectedAdminToken(): string | null {
  if (process.env.ADMIN_ACCESS_TOKEN && process.env.ADMIN_ACCESS_TOKEN.trim().length > 0) {
    return process.env.ADMIN_ACCESS_TOKEN.trim();
  }
  if (process.env.NODE_ENV !== "production") {
    return "dev-concierge-admin-2026";
  }
  return null;
}

export function verifyAdminToken(candidate: string | null | undefined): boolean {
  const expected = getExpectedAdminToken();
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function isAdminRequest(request: NextRequest): boolean {
  const headerToken = request.headers.get("x-admin-token");
  if (verifyAdminToken(headerToken)) return true;

  const cookieToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminToken(cookieToken);
}

export async function isAdminServerSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminToken(cookieToken);
}
