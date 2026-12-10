import { NextResponse } from "next/server";
import { fail, jsonState, requireEditor } from "@/lib/http";
import { deleteAction, deletePartner, deleteRisk, deleteSolution, updateAction, updateDecision, updatePartner, updateRisk, updateSolution } from "@/lib/store";

export const runtime = "nodejs";

const updates = {
  actions: updateAction,
  decisions: updateDecision,
  risks: updateRisk,
  solutions: updateSolution,
  partners: updatePartner,
} as const;

const removes = {
  actions: deleteAction,
  risks: deleteRisk,
  solutions: deleteSolution,
  partners: deletePartner,
} as const;

type Collection = keyof typeof updates;

export async function PATCH(request: Request, context: { params: Promise<{ collection: string; id: string }> }) {
  const auth = await requireEditor();
  if (!auth.ok) return auth.error;
  const { collection, id } = await context.params;
  const update = updates[collection as Collection];
  if (!update) return NextResponse.json({ error: "Check the form and try again." }, { status: 404 });
  try {
    const body = await request.json();
    const result = await update(id, body, auth.session);
    if (result?.missing) return NextResponse.json({ error: "That record is no longer here." }, { status: 404 });
    return await jsonState(auth.session);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ collection: string; id: string }> }) {
  const auth = await requireEditor();
  if (!auth.ok) return auth.error;
  const { collection, id } = await context.params;
  const remove = removes[collection as keyof typeof removes];
  if (!remove) return NextResponse.json({ error: "That record cannot be deleted." }, { status: 404 });
  try {
    const result = await remove(id, auth.session);
    if (result.missing) return NextResponse.json({ error: "That record is no longer here." }, { status: 404 });
    return await jsonState(auth.session);
  } catch (error) {
    return fail(error);
  }
}
