import { notFound } from "next/navigation";
import { PublicFooter, PublicHeader } from "@/components/public-header";
import { CheckInControl } from "@/components/check-in-control";
import { canEdit, getSession } from "@/lib/auth";
import { passQrSvg, siteOrigin } from "@/lib/site";
import { getRegistrationByToken } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata = { title: "Your pass · RevTech Summit 2027" };

export default async function PassPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ sent?: string }>;
}) {
  const { token } = await params;
  const { sent } = await searchParams;
  const registration = await getRegistrationByToken(token);
  if (!registration) notFound();
  const origin = await siteOrigin();
  const svg = await passQrSvg(`${origin}/pass/${registration.token}`);
  const session = await getSession();
  const staff = !!session && canEdit(session.role);
  const checkedIn = registration.status === "checked-in";

  return (
    <>
      <PublicHeader compact />
      <main>
        {sent === "1" && (
          <p className="note wrap" style={{ marginTop: 16 }}>A copy of this pass was emailed to you. Save this screen as well.</p>
        )}
        {sent === "0" && (
          <p className="note wrap" style={{ marginTop: 16 }} role="alert">The email could not be queued. This screen is your pass. Save it.</p>
        )}
        <article className="pass">
          <p className="k">RevTech Summit 2027</p>
          <h2>{registration.name}</h2>
          <p>{registration.organisation || "Guest"}</p>
          <p className="sub">{registration.audience}</p>
          <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />
          <p className={checkedIn ? "pill s-Done" : "pill"}>{checkedIn ? "Checked in" : "Registered"}</p>
          <p className="sub">22–23 April 2027 · Abuja</p>
          <p className="sub">Show this code at the door. It does not contain your email.</p>
        </article>
        {staff && <CheckInControl token={registration.token} checkedIn={checkedIn} />}
      </main>
      <PublicFooter />
    </>
  );
}
