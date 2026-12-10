import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Planning hub sign-in · RevTech Summit 2027" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");
  const showDemo = process.env.SHOW_DEMO_LOGIN === "true" || (process.env.NODE_ENV !== "production" && process.env.SHOW_DEMO_LOGIN !== "false");
  return (
    <>
      <header className="band compact">
        <div className="wrap" style={{ display: "block" }}>
          <Link className="logo" href="/"><Image src="/nrs-logo.png" alt="Nigeria Revenue Service" width={164} height={48} /></Link>
          <p className="meta pop">Planning hub · IT Strategy & Programme Management Office</p>
          <h1><Image className="rtlogo" src="/revtech-logo.png" alt="RevTech Summit 2027" width={440} height={116} /></h1>
          <p className="tag">Staff sign-in. The public Summit site is on the home page.</p>
        </div>
      </header>
      <main>
        <LoginForm showDemo={showDemo} password={showDemo ? process.env.SEED_PASSWORD || "revtech-2027" : ""} />
      </main>
    </>
  );
}
