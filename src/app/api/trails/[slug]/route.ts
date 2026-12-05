import { NextResponse } from "next/server";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const detail = getPublicTrailBySlug(slug);
  if (!detail) {
    return NextResponse.json({ error: "Trail not found" }, { status: 404 });
  }
  return NextResponse.json(detail, { status: 200 });
}
