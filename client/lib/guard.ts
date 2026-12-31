import { SERIAL_PARAM } from "./types";

/** Reads the serial number from what the camera found: the sticker's web address, or a plain serial number. */
export function parseSerial(text: string): string | null {
  const t = text.trim();
  if (!t) return null;
  try {
    const found = new URL(t).searchParams.get(SERIAL_PARAM)?.trim();
    return found || null;
  } catch {
    /* not a web address */
  }
  return /^[\w./-]{3,64}$/.test(t) ? t : null;
}

export const deviceHref = (serial: string) => `/guard/device?${SERIAL_PARAM}=${encodeURIComponent(serial)}`;