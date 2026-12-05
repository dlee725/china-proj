import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { submitPublicConciergeRequest } from "@/lib/store/concierge-store";

/**
 * Write-only public concierge intake.
 * Encrypts passport PII into hiker_traveler_vault and returns ONLY opaque reference_code + status.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = submitPublicConciergeRequest(body);
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", issues: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Unable to process booking request" },
      { status: 500 },
    );
  }
}
