import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { canAdmin, canEdit, getSession } from "./auth";
import { getState, StoreError } from "./store";
import type { SessionUser } from "./types";
import { firstError } from "./validate";

type Guard = { ok: true; session: SessionUser } | { ok: false; error: NextResponse };

async function guard(kind: "user" | "editor" | "admin"): Promise<Guard> {
  const session = await getSession();
  if (!session) return { ok: false, error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  if (kind === "editor" && !canEdit(session.role)) return { ok: false, error: NextResponse.json({ error: "You have view access only." }, { status: 403 }) };
  if (kind === "admin" && !canAdmin(session.role)) return { ok: false, error: NextResponse.json({ error: "Only the programme manager can do that." }, { status: 403 }) };
  return { ok: true, session };
}

export function requireUser() {
  return guard("user");
}

export function requireEditor() {
  return guard("editor");
}

export function requireAdmin() {
  return guard("admin");
}

export async function jsonState(session: SessionUser, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ...extra, state: await getState(session) });
}

export function fail(error: unknown) {
  if (error instanceof StoreError) {
    const headers = error.status === 429 ? { "retry-after": "900" } : undefined;
    return NextResponse.json({ error: error.message }, { status: error.status, headers });
  }
  if (error instanceof ZodError) return NextResponse.json({ error: firstError(error) }, { status: 400 });
  if (error instanceof Error && /^(Give |Name |Enter |That |Keep |Nothing |Import |Check |Use )/.test(error.message)) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  console.error(error);
  return NextResponse.json({ error: "The data store could not be reached. Your change was not saved." }, { status: 503 });
}
