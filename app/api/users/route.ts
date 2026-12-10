import { fail, jsonState, requireAdmin } from "@/lib/http";
import { createUser } from "@/lib/store";
import { userSchema } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.error;
  try {
    const data = userSchema.parse(await request.json());
    await createUser(data, auth.session);
    return await jsonState(auth.session);
  } catch (error) {
    return fail(error);
  }
}
