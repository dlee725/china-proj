import Stripe from "stripe";
import type { BookingPassPlan } from "./pass-token";

export const PLAN_CONFIG: Record<
  BookingPassPlan,
  {
    name: string;
    description: string;
    unitAmountCents: number;
    durationDays: number;
  }
> = {
  trip: {
    name: "GoYonder Single Trip Pass",
    description:
      "Mandarin guesthouse room holds & licensed trailhead transfer coordination for one trail.",
    unitAmountCents: 1900,
    durationDays: 90,
  },
  season: {
    name: "GoYonder All-Access Season Pass",
    description:
      "Unlimited local booking requests across all western China trails for 12 months.",
    unitAmountCents: 3900,
    durationDays: 365,
  },
};

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key);
}
