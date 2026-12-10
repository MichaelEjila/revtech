import { NextResponse } from "next/server";
import { fail, jsonState, requireAdmin } from "@/lib/http";
import { updateUser } from "@/lib/store";
import { userPatchSchema } from "@/lib/validate";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.error;
  try {
    const { id } = await context.params;
    const data = userPatchSchema.parse(await request.json());
    const result = await updateUser(id, data, auth.session);
    if (result.missing) return NextResponse.json({ error: "That person is no longer here." }, { status: 404 });
    return await jsonState(auth.session);
  } catch (error) {
    return fail(error);
  }
}
