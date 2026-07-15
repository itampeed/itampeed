import { NextResponse } from "next/server";
import { SESSION_COOKIE, sessionToken, validCredentials } from "@/lib/adminAuth";

export async function POST(req: Request) {
  const { username, password } = await req.json().catch(() => ({}));

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !validCredentials(username, password)
  ) {
    return NextResponse.json(
      { error: "Invalid username or password" },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
  return res;
}
