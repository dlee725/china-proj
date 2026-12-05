import { NextResponse, type NextRequest } from "next/server";
import { z, ZodError } from "zod";
import { isAdminRequest } from "@/lib/security/admin-auth";
import { adminGenerateWechatDraft } from "@/lib/store/concierge-store";

const DraftBodySchema = z.object({
  booking_request_id: z.string().uuid(),
  private_vendor_id: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = DraftBodySchema.parse(await request.json());
    const log = adminGenerateWechatDraft(body);
    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", issues: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate draft" },
      { status: 400 },
    );
  }
}
