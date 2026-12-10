"use client";

import { useState } from "react";

const DEMOS = [
  ["itspmo@revtech.nrs", "Programme manager", "Edit everything, manage access"],
  ["committee@revtech.nrs", "Organising Committee", "Update actions, decisions, risks, stakeholders and solutions"],
  ["sponsor@revtech.nrs", "Executive Sponsor", "View only. Contact details stay hidden"],
];

export function LoginForm({ showDemo, password }: { showDemo: boolean; password: string }) {
  const [email, setEmail] = useState(showDemo ? DEMOS[0][0] : "");
  const [secret, setSecret] = useState(showDemo ? password : "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password: secret }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Email or password is not recognised.");
      window.location.href = "/admin";
    } catch (err) {
      setError(err instanceof Error ? err.message : "The data store could not be reached.");
      setPending(false);
    }
  }

  return (
    <form className="card login-card" onSubmit={submit}>
      <h2>Sign in</h2>
      <p className="lead">Named access only. Use the email you were invited with.</p>
      {error && <p className="note" role="alert">{error}</p>}
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <label htmlFor="password">Password</label>
      <input id="password" type="password" autoComplete="current-password" value={secret} onChange={(event) => setSecret(event.target.value)} required />
      <button className="pri" type="submit" disabled={pending} style={{ marginTop: 16, width: "100%" }}>{pending ? "Signing in…" : "Sign in"}</button>
      {showDemo && (
        <div className="demo">
          <p className="lead" style={{ marginTop: 16 }}>Demo accounts, until NRS sign-in is connected. Password: {password}</p>
          {DEMOS.map(([address, name, detail]) => (
            <button key={address} type="button" onClick={() => { setEmail(address); setSecret(password); }}>
              <b>{name}</b>
              <span className="sub" style={{ display: "block", color: "var(--mut)" }}>{address} · {detail}</span>
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
