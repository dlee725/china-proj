import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { BookingPassPlanSchema } from "@/lib/billing/pass-token";
import { getStripeClient, PLAN_CONFIG } from "@/lib/billing/stripe";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";

const CheckoutInputSchema = z.object({
  planId: BookingPassPlanSchema,
  trailSlug: z.string().min(1),
  email: z.string().trim().email(),
});

export async function POST(request: Request) {
  try {
    const body = CheckoutInputSchema.parse(await request.json());
    const trailDetail = getPublicTrailBySlug(body.trailSlug);
    if (!trailDetail) {
      return NextResponse.json({ error: "Trail not found" }, { status: 404 });
    }

    const origin =
      request.headers.get("origin") ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      "http://localhost:3000";

    const stripe = getStripeClient();
    if (!stripe) {
      if (process.env.NODE_ENV !== "production") {
        const demoSessionId = `dev_demo_${body.planId}_${Date.now()}`;
        const demoUrl = `${origin}/trails/${body.trailSlug}/book?checkout=success&session_id=${encodeURIComponent(demoSessionId)}&planId=${encodeURIComponent(body.planId)}&email=${encodeURIComponent(body.email)}`;
        return NextResponse.json({ url: demoUrl, demo: true });
      }
      return NextResponse.json(
        {
          error:
            "Stripe checkout is not configured yet. Add STRIPE_SECRET_KEY to .env.local.",
        },
        { status: 503 },
      );
    }

    const plan = PLAN_CONFIG[body.planId];

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: body.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: plan.unitAmountCents,
            product_data: {
              name: plan.name,
              description:
                body.planId === "trip"
                  ? `${plan.description} (${trailDetail.trail.name_en})`
                  : plan.description,
            },
          },
        },
      ],
      metadata: {
        planId: body.planId,
        trailSlug: body.trailSlug,
      },
      success_url: `${origin}/trails/${body.trailSlug}/book?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/trails/${body.trailSlug}?checkout=cancelled`,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Unable to initialize checkout session URL" },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid checkout input", issues: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 },
    );
  }
}
