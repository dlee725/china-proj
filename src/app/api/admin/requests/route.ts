import { NextResponse, type NextRequest } from "next/server";
import { z, ZodError } from "zod";
import { BookingRequestStatusSchema } from "@/lib/schemas";
import { isAdminRequest } from "@/lib/security/admin-auth";
import {
  adminListBookingRequests,
  adminListOutreachLogs,
  adminUpdateBookingRequest,
} from "@/lib/store/concierge-store";

const PatchRequestSchema = z.object({
  id: z.string().uuid(),
  status: BookingRequestStatusSchema.optional(),
  private_vendor_id: z.string().uuid().nullable().optional(),
  vendor_confirmation_ref: z.string().trim().nullable().optional(),
  quoted_rate_cny: z.number().int().nonnegative().nullable().optional(),
  net_rate_cny: z.number().int().nonnegative().nullable().optional(),
});

export function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    {
      requests: adminListBookingRequests(),
      outreach_logs: adminListOutreachLogs(),
    },
    { status: 200 },
  );
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const payload = PatchRequestSchema.parse(await request.json());
    const updated = adminUpdateBookingRequest(payload);
    if (!updated) {
      return NextResponse.json({ error: "Booking request not found" }, { status: 404 });
    }
    return NextResponse.json({ request: updated }, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", issues: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
