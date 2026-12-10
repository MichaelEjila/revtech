import { fail, jsonState, requireUser } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.error;
  try {
    return await jsonState(auth.session);
  } catch (error) {
    return fail(error);
  }
}
