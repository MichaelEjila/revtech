import { NextResponse } from "next/server";
import { clearCookie } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  const cookie = clearCookie();
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
