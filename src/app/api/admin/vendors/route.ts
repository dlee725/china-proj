import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { isAdminRequest } from "@/lib/security/admin-auth";
import { adminAddVendor, adminListVendors } from "@/lib/store/concierge-store";

export function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ vendors: adminListVendors() }, { status: 200 });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const vendor = adminAddVendor(body);
    return NextResponse.json({ vendor }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", issues: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: "Failed to add vendor" }, { status: 500 });
  }
}
