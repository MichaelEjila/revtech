import { redirect } from "next/navigation";
import { Portal } from "@/components/portal";
import { getSession } from "@/lib/auth";
import { getState, StoreError } from "@/lib/store";
import type { PortalState } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = { title: "Planning hub · RevTech Summit 2027" };

const empty = (contactsHidden: boolean): PortalState => ({
  actions: [],
  decisions: [],
  risks: [],
  solutions: [],
  partners: [],
  log: [],
  users: [],
  contactsHidden,
  ephemeral: false,
  serverTime: "",
});

export default async function AdminPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  try {
    const state = await getState(user);
    return <Portal user={user} initial={state} loadError={null} />;
  } catch (error) {
    console.error(error);
    return (
      <Portal
        user={user}
        initial={empty(user.role === "viewer")}
        loadError={error instanceof StoreError ? error.message : "Can’t reach the tracker yet. The plan tabs stay available, and edits are paused until the connection returns."}
      />
    );
  }
}
