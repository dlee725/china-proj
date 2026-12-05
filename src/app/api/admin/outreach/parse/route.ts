import { NextResponse, type NextRequest } from "next/server";
import { z, ZodError } from "zod";
import { isAdminRequest } from "@/lib/security/admin-auth";
import { adminParseAndLogVendorReply } from "@/lib/store/concierge-store";

const ParseReplyBodySchema = z.object({
  booking_request_id: z.string().uuid(),
  private_vendor_id: z.string().uuid(),
  raw_reply_zh: z.string().trim().min(2),
});

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = ParseReplyBodySchema.parse(await request.json());
    const result = adminParseAndLogVendorReply(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", issues: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to parse reply" },
      { status: 400 },
    );
  }
}
