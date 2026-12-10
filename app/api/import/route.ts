import { fail, jsonState, requireAdmin } from "@/lib/http";
import { importCsv } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.error;
  try {
    const body = (await request.json()) as { kind?: string; csv?: string };
    if (body.kind !== "actions" && body.kind !== "partners") {
      return fail(new Error("Check the form and try again."));
    }
    const count = await importCsv(body.kind, String(body.csv || ""), auth.session);
    return await jsonState(auth.session, { count });
  } catch (error) {
    return fail(error);
  }
}
