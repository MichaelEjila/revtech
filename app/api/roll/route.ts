import { fail, jsonState, requireAdmin } from "@/lib/http";
import { rollWeek } from "@/lib/store";

export const runtime = "nodejs";

export async function POST() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.error;
  try {
    const count = await rollWeek(auth.session);
    return await jsonState(auth.session, { count });
  } catch (error) {
    return fail(error);
  }
}
