import Link from "next/link";
import { redirect } from "next/navigation";
import { canEdit, getSession } from "@/lib/auth";
import { listOutbound } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = { title: "Mail outbox · RevTech Summit 2027" };

export default async function OutboxPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!canEdit(session.role)) {
    return (
      <main>
        <div className="wrap" style={{ paddingTop: 32 }}>
          <h2>Mail outbox</h2>
          <p className="note">Registration emails are limited to people who run the door. Your access is view only.</p>
          <p><Link href="/admin">Back to the planning hub</Link></p>
        </div>
      </main>
    );
  }
  const messages = await listOutbound();
  return (
    <main>
      <div className="wrap" style={{ paddingTop: 28, paddingBottom: 48 }}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>Mail outbox</h2>
          <Link className="btn" href="/admin">Planning hub</Link>
        </div>
        <p className="lead">Registration mail is stored here. Nothing is delivered. When a provider is connected, this same message is what gets sent, and this list becomes the send log.</p>
        {messages.length ? messages.map((message) => (
          <article className="card" key={message.id} style={{ marginTop: 12 }}>
            <p className="k">{message.transport === "mock" ? "Mock · not delivered" : message.transport}</p>
            <h3 style={{ margin: "6px 0" }}>{message.subject}</h3>
            <p className="sub">To {message.to} · {message.createdAt.slice(0, 16).replace("T", " ")}</p>
            <pre className="letter">{message.text}</pre>
          </article>
        )) : <p className="empty">No registration emails yet.</p>}
      </div>
    </main>
  );
}
