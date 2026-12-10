import { storeOutbound, type OutboundMail, type Registration } from "./store";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character] || character
  ));
}

export function composePassEmail(registration: Registration, passUrl: string, existing: boolean): OutboundMail {
  const subject = existing ? "Your RevTech Summit 2027 pass, again" : "Your RevTech Summit 2027 pass";
  const greeting = `Hello ${registration.name},`;
  const intro = existing
    ? "This email address is already registered. Here is the same pass again."
    : "Your pass for the RevTech Summit is ready.";
  const text = [
    greeting,
    "",
    intro,
    "22–23 April 2027 · Abuja",
    "",
    "Open your pass and save the QR code:",
    passUrl,
    "",
    "Show that code at the door. The code is only a link to this pass. It does not contain your email.",
    "",
    "If you did not register, you can ignore this message.",
  ].join("\n");
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f6f4f1;color:#2e3438;font-family:Tahoma,sans-serif;">
    <p style="margin:0 0 8px;color:#d42e12;font-weight:700;">RevTech Summit 2027</p>
    <p>${escapeHtml(greeting)}</p>
    <p>${escapeHtml(intro)}</p>
    <p>22–23 April 2027 · Abuja</p>
    <p><a href="${escapeHtml(passUrl)}" style="display:inline-block;background:#d42e12;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;">Open your pass</a></p>
    <p>Or copy this link:<br><a href="${escapeHtml(passUrl)}">${escapeHtml(passUrl)}</a></p>
    <p>Show the QR code on that page at the door. The code is only a link to this pass. It does not contain your email.</p>
    <p style="color:#5c6469;">If you did not register, you can ignore this message.</p>
  </body>
</html>`;
  return { to: registration.email, subject, text, html, kind: "registration-pass" };
}

export async function sendPassEmail(registration: Registration, passUrl: string, existing: boolean) {
  const message = composePassEmail(registration, passUrl, existing);
  const transport = process.env.MAIL_TRANSPORT || "mock";
  if (transport !== "mock") {
    return { ok: false as const, error: `Mail transport “${transport}” is not connected.` };
  }
  const id = await storeOutbound(message, "mock");
  return { ok: true as const, id, transport: "mock" as const };
}
