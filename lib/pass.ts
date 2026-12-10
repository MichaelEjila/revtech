export function passTokenFromScan(value: string) {
  const text = value.trim();
  if (!text) return null;
  try {
    const url = new URL(text, "https://revtech.local");
    const match = url.pathname.match(/^\/pass\/([A-Za-z0-9_-]+)\/?$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}
