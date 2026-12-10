import Link from "next/link";
import { redirect } from "next/navigation";
import { canEdit, getSession } from "@/lib/auth";
import { listRegistrations } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = { title: "Check-in · RevTech Summit 2027" };

export default async function CheckInPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const { q = "" } = await searchParams;
  if (!canEdit(session.role)) {
    return (
      <main>
        <div className="wrap" style={{ paddingTop: 32 }}>
          <h2>Check-in</h2>
          <p className="note">Guest names and emails are limited to people who run the door. Your access is view only.</p>
          <p><Link href="/admin">Back to the planning hub</Link></p>
        </div>
      </main>
    );
  }
  const guests = await listRegistrations(q);
  const checked = guests.filter((guest) => guest.status === "checked-in").length;
  return (
    <main>
      <div className="wrap" style={{ paddingTop: 28, paddingBottom: 48 }}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>Check-in</h2>
          <Link className="btn" href="/admin">Planning hub</Link>
        </div>
        <p className="lead">{guests.length} showing · {checked} checked in on this list. Scanning a pass opens it. Signed-in editors see the check-in button on the pass.</p>
        <form className="tools" action="/admin/check-in">
          <input className="grow" type="search" name="q" defaultValue={q} placeholder="Search name, email or organisation" aria-label="Search guests" />
          <button className="pri" type="submit">Search</button>
        </form>
        {guests.length ? (
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Name</th><th>Organisation</th><th>Audience</th><th>Email</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {guests.map((guest) => (
                  <tr key={guest.id}>
                    <td className="t-title" data-l="Name">{guest.name}</td>
                    <td data-l="Organisation">{guest.organisation || "—"}</td>
                    <td data-l="Audience">{guest.audience}</td>
                    <td data-l="Email">{guest.email}</td>
                    <td data-l="Status"><span className={guest.status === "checked-in" ? "pill s-Done" : "pill"}>{guest.status === "checked-in" ? "Checked in" : "Registered"}</span></td>
                    <td data-l=""><a className="btn" href={`/pass/${guest.token}`}>Open pass</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="empty">No guests match.</p>}
      </div>
    </main>
  );
}
