"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CheckInControl({ token, checkedIn }: { token: string; checkedIn: boolean }) {
  const router = useRouter();
  const [done, setDone] = useState(checkedIn);
  const [message, setMessage] = useState(checkedIn ? "Already checked in." : "");
  const [pending, setPending] = useState(false);

  async function checkIn() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/check-in/${token}`, { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Check-in could not be saved.");
      setDone(true);
      setMessage(data.already ? "Already checked in." : "Checked in.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Check-in could not be saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="card login-card" style={{ marginTop: 0 }}>
      <h2>Staff check-in</h2>
      <p className="lead">You are signed in as staff. Guests only see the pass above.</p>
      {message && <p className="note" role="status">{message}</p>}
      <button className="pri" type="button" disabled={pending || done} onClick={checkIn}>{done ? "Checked in" : pending ? "Saving…" : "Check in"}</button>
      <p style={{ marginTop: 12 }}><a href="/admin/check-in">Open the guest list</a></p>
    </div>
  );
}
