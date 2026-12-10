import { NextResponse } from "next/server";
import { fail, requireEditor } from "@/lib/http";
import { checkInGuest } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(_request: Request, context: { params: Promise<{ token: string }> }) {
  const auth = await requireEditor();
  if (!auth.ok) return auth.error;
  try {
    const { token } = await context.params;
    const result = await checkInGuest(token, auth.session);
    if (!result) return NextResponse.json({ error: "That pass was not found." }, { status: 404 });
    return NextResponse.json({ already: result.already, status: result.registration.status });
  } catch (error) {
    return fail(error);
  }
}
