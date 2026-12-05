import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminToken,
} from "@/lib/security/admin-auth";

const LoginSchema = z.object({
  token: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = LoginSchema.parse(await request.json());
    if (!verifyAdminToken(body.token)) {
      return NextResponse.json({ error: "Invalid admin token" }, { status: 401 });
    }

    const res = NextResponse.json({ authenticated: true }, { status: 200 });
    res.cookies.set(ADMIN_SESSION_COOKIE, body.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export function DELETE() {
  const res = NextResponse.json({ authenticated: false }, { status: 200 });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
