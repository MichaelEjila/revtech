import { NextResponse } from "next/server";
import { encodeSession, sessionCookie } from "@/lib/auth";
import { fail } from "@/lib/http";
import { authenticate } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const user = await authenticate(String(body.email || ""), String(body.password || ""));
    if (!user) return NextResponse.json({ error: "Email or password is not recognised." }, { status: 401 });
    const response = NextResponse.json({ user });
    const cookie = sessionCookie(encodeSession(user));
    response.cookies.set(cookie.name, cookie.value, cookie.options);
    return response;
  } catch (error) {
    return fail(error);
  }
}
