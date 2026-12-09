import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";

export const BOOKING_PASS_COOKIE = "cloudstep_pass";

export const BookingPassPlanSchema = z.enum(["trip", "season"]);
export type BookingPassPlan = z.infer<typeof BookingPassPlanSchema>;

export const BookingPassPayloadSchema = z.object({
  planId: BookingPassPlanSchema,
  trailSlug: z.string().min(1).nullable(),
  email: z.string().email(),
  stripeSessionId: z.string().min(1),
  exp: z.number().int().positive(),
});

export type BookingPassPayload = z.infer<typeof BookingPassPayloadSchema>;

function getPassSigningSecret(): string | null {
  const configured = process.env.PASS_SIGNING_SECRET?.trim();
  if (configured && configured.length > 0) {
    return configured;
  }
  if (process.env.NODE_ENV !== "production") {
    return "dev-cloudstep-pass-secret-2026";
  }
  return null;
}

function signDigest(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

export function signBookingPassToken(payload: BookingPassPayload): string {
  const secret = getPassSigningSecret();
  if (!secret) {
    throw new Error("PASS_SIGNING_SECRET must be set in production.");
  }
  const validated = BookingPassPayloadSchema.parse(payload);
  const encoded = Buffer.from(JSON.stringify(validated), "utf8").toString(
    "base64url",
  );
  const signature = signDigest(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifyBookingPassToken(
  token: string | null | undefined,
): BookingPassPayload | null {
  if (!token) return null;
  const secret = getPassSigningSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signDigest(encoded, secret);
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const raw = Buffer.from(encoded, "base64url").toString("utf8");
    const parsed = BookingPassPayloadSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    if (parsed.data.exp <= Date.now()) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function isPassValidForTrail(
  payload: BookingPassPayload | null,
  trailSlug: string,
): boolean {
  if (!payload) return false;
  if (payload.planId === "season") return true;
  return payload.trailSlug === trailSlug;
}

export function buildPassCookieOptions(expMs: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expMs),
  };
}
