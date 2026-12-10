import { NextResponse } from "next/server";
import { fail } from "@/lib/http";
import { sendPassEmail } from "@/lib/mail";
import { siteOrigin } from "@/lib/site";
import { guardRegistrationRate, registerGuest, registrationAddress } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    await guardRegistrationRate(registrationAddress(request), email);
    const result = await registerGuest(body);
    const origin = await siteOrigin();
    const passUrl = `${origin}/pass/${result.registration.token}`;
    let emailed = false;
    try {
      const mail = await sendPassEmail(result.registration, passUrl, result.existing);
      emailed = mail.ok;
    } catch {
      emailed = false;
    }
    return NextResponse.json({ token: result.registration.token, existing: result.existing, emailed });
  } catch (error) {
    return fail(error);
  }
}
