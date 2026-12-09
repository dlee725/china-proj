import { NextResponse, type NextRequest } from "next/server";
import {
  BOOKING_PASS_COOKIE,
  BookingPassPlanSchema,
  buildPassCookieOptions,
  isPassValidForTrail,
  signBookingPassToken,
} from "@/lib/billing/pass-token";
import { getStripeClient, PLAN_CONFIG } from "@/lib/billing/stripe";

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id")?.trim();
  const requestedTrailSlug = request.nextUrl.searchParams
    .get("trailSlug")
    ?.trim();

  if (!sessionId) {
    return NextResponse.json(
      { error: "Missing session_id parameter" },
      { status: 400 },
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    if (
      process.env.NODE_ENV !== "production" &&
      sessionId.startsWith("dev_demo_")
    ) {
      const parsedPlan = BookingPassPlanSchema.safeParse(
        request.nextUrl.searchParams.get("planId"),
      );
      const planId = parsedPlan.success ? parsedPlan.data : "trip";
      const email =
        request.nextUrl.searchParams.get("email")?.trim() ||
        "hiker@goyonderchina.com";
      const durationMs =
        PLAN_CONFIG[planId].durationDays * 24 * 60 * 60 * 1000;
      const exp = Date.now() + durationMs;
      const payload = {
        planId,
        trailSlug: planId === "season" ? null : (requestedTrailSlug ?? null),
        email,
        stripeSessionId: sessionId,
        exp,
      };
      const token = signBookingPassToken(payload);
      const unlocked = requestedTrailSlug
        ? isPassValidForTrail(payload, requestedTrailSlug)
        : true;
      const response = NextResponse.json({
        unlocked,
        planId,
        trailSlug: payload.trailSlug,
        demo: true,
      });
      response.cookies.set(
        BOOKING_PASS_COOKIE,
        token,
        buildPassCookieOptions(exp),
      );
      return response;
    }

    return NextResponse.json(
      { error: "Stripe checkout is not configured" },
      { status: 503 },
    );
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { unlocked: false, error: "Payment not completed" },
        { status: 402 },
      );
    }

    const parsedPlan = BookingPassPlanSchema.safeParse(
      session.metadata?.planId,
    );
    const planId = parsedPlan.success ? parsedPlan.data : "trip";
    const trailSlug = session.metadata?.trailSlug ?? requestedTrailSlug ?? null;
    const email =
      session.customer_details?.email ??
      session.customer_email ??
      "hiker@goyonderchina.com";

    const durationMs = PLAN_CONFIG[planId].durationDays * 24 * 60 * 60 * 1000;
    const exp = Date.now() + durationMs;

    const payload = {
      planId,
      trailSlug: planId === "season" ? null : trailSlug,
      email,
      stripeSessionId: session.id,
      exp,
    };

    const token = signBookingPassToken(payload);
    const unlocked = requestedTrailSlug
      ? isPassValidForTrail(payload, requestedTrailSlug)
      : true;

    const response = NextResponse.json({
      unlocked,
      planId,
      trailSlug: payload.trailSlug,
    });
    response.cookies.set(BOOKING_PASS_COOKIE, token, buildPassCookieOptions(exp));
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify checkout session" },
      { status: 400 },
    );
  }
}
