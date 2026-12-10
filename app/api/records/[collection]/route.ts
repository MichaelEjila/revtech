import { fail, jsonState, requireEditor } from "@/lib/http";
import { createAction, createDecision, createPartner, createRisk, createSolution } from "@/lib/store";

export const runtime = "nodejs";

const creators = {
  actions: createAction,
  decisions: createDecision,
  risks: createRisk,
  solutions: createSolution,
  partners: createPartner,
} as const;

type Collection = keyof typeof creators;

export async function POST(request: Request, context: { params: Promise<{ collection: string }> }) {
  const auth = await requireEditor();
  if (!auth.ok) return auth.error;
  const { collection } = await context.params;
  const create = creators[collection as Collection];
  if (!create) return fail(new Error("Check the form and try again."));
  try {
    const body = await request.json();
    await create(body, auth.session);
    return await jsonState(auth.session);
  } catch (error) {
    return fail(error);
  }
}
