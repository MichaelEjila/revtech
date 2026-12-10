import { headers } from "next/headers";
import QRCode from "qrcode";

export async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host") || "localhost:3000";
  const proto = headerList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function passQrSvg(url: string) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    width: 280,
    color: { dark: "#2E3438", light: "#FFFFFF" },
  });
  return svg.replace(/<\?xml[^>]*>/, "");
}
