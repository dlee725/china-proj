import { NextResponse, type NextRequest } from "next/server";
import {
  BOOKING_PASS_COOKIE,
  isPassValidForTrail,
  verifyBookingPassToken,
} from "@/lib/billing/pass-token";

export async function GET(request: NextRequest) {
  const trailSlug = request.nextUrl.searchParams.get("trailSlug")?.trim() ?? "";
  const token = request.cookies.get(BOOKING_PASS_COOKIE)?.value;
  const payload = verifyBookingPassToken(token);

  if (!payload) {
    return NextResponse.json({ unlocked: false, planId: null });
  }

  const unlocked = trailSlug
    ? isPassValidForTrail(payload, trailSlug)
    : true;

  return NextResponse.json({
    unlocked,
    planId: unlocked ? payload.planId : null,
  });
}
