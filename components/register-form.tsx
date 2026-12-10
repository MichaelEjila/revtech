"use client";

import { useState } from "react";
import { AUDIENCE_OPTIONS } from "@/lib/constants";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [audience, setAudience] = useState<string>(AUDIENCE_OPTIONS[0]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, organisation, audience }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Registration could not be saved.");
      window.location.href = `/pass/${data.token}?sent=${data.emailed ? "1" : "0"}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration could not be saved.");
      setPending(false);
    }
  }

  return (
    <form className="card login-card" onSubmit={submit}>
      <h2>Register</h2>
      <p className="lead">Free entry. Your QR pass appears on the next screen, and a copy is emailed to you. Show that code at the door.</p>
      {error && <p className="note" role="alert">{error}</p>}
      <label htmlFor="reg-name">Name</label>
      <input id="reg-name" value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" />
      <label htmlFor="reg-email">Email</label>
      <input id="reg-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" />
      <label htmlFor="reg-org">Organisation</label>
      <input id="reg-org" value={organisation} onChange={(event) => setOrganisation(event.target.value)} autoComplete="organization" />
      <label htmlFor="reg-audience">I am coming as</label>
      <select id="reg-audience" value={audience} onChange={(event) => setAudience(event.target.value)}>
        {AUDIENCE_OPTIONS.map((option) => <option key={option}>{option}</option>)}
      </select>
      <button className="pri" type="submit" disabled={pending} style={{ marginTop: 16, width: "100%" }}>{pending ? "Saving…" : "Get my pass"}</button>
      <p className="lead" style={{ marginTop: 14 }}>Your name, email and organisation are used only to admit you to the Summit and to know who attended. They are deleted after the day-90 review.</p>
    </form>
  );
}
