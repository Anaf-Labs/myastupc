// lib/qrSticker.ts — builds the printable QR sticker for a device (browser only).
//
// What the QR code opens:   <NEXT_PUBLIC_FRONTEND_URL>?serial-number=<device serial number>
// Put the real, public address of your site in .env, for example:
//   NEXT_PUBLIC_FRONTEND_URL=https://tracker.astu.edu.et
// (If it is missing, the address of the current page is used. On your computer that is localhost,
//  so never print stickers from a development build.)
//
// Colours follow ASTU: blue for the code, green for the three corner squares.

export const QR_PARAM = "serial-number";

export const STICKER_W = 600;  // pixels. Print about 25 mm wide (roughly 600 dpi).
export const STICKER_H = 760;  // about 32 mm tall at that size

const BLUE = "#0c3b73";
const GREEN = "#0f7a43";
const MUTED = "#4a5b6d";
const QR_BOX = 460;            // the code is drawn inside a box this big
const QR_TOP = 70;

/** The address the QR code opens. */
export function deviceQrUrl(serial: string, base?: string): string {
  const root = base ?? process.env.NEXT_PUBLIC_FRONTEND_URL ?? (typeof window !== "undefined" ? window.location.origin : "");
  const url = new URL("/guest/",root);
  url.searchParams.set(QR_PARAM, serial);
  return url.toString();
}

export interface QrMatrix { size: number; isDark: (row: number, col: number) => boolean }

export async function buildMatrix(text: string): Promise<QrMatrix> {
  //@ts-ignore
  const { create } = await import("qrcode"); // loaded only when a sticker is needed
  const qr = create(text, { errorCorrectionLevel: "H" }); // "H" = still readable if part of the sticker gets scratched
  const { size, data } = qr.modules;
  return { size, isDark: (r, c) => data[r * size + c] === 1 };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, m: number) {
  ctx.fillStyle = GREEN;  roundRect(ctx, x, y, 7 * m, 7 * m, 2 * m);                  ctx.fill();
  ctx.fillStyle = "#fff"; roundRect(ctx, x + m, y + m, 5 * m, 5 * m, 1.2 * m);        ctx.fill();
  ctx.fillStyle = BLUE;   roundRect(ctx, x + 2 * m, y + 2 * m, 3 * m, 3 * m, 0.9 * m); ctx.fill();
}

/** Draws the whole sticker: rounded border, the QR code, and the roll number under it. */
export function drawSticker(ctx: CanvasRenderingContext2D, matrix: QrMatrix, rollNo: string) {
  const W = STICKER_W, H = STICKER_H, n = matrix.size;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  roundRect(ctx, 5, 5, W - 10, H - 10, 48);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = BLUE;
  ctx.stroke();

  // Whole-pixel modules keep the edges crisp, which makes the code easier to scan.
  const m = Math.floor(QR_BOX / n);
  const qr = m * n;
  const left = Math.round((W - qr) / 2);
  const top = QR_TOP + Math.round((QR_BOX - qr) / 2);

  const inEye = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  ctx.fillStyle = BLUE;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!inEye(r, c) && matrix.isDark(r, c)) ctx.fillRect(left + c * m, top + r * m, m, m);
    }
  }
  eye(ctx, left, top, m);
  eye(ctx, left + (n - 7) * m, top, m);
  eye(ctx, left, top + (n - 7) * m, m);

  // Roll number
  const font = "'Segoe UI', system-ui, -apple-system, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = MUTED;
  ctx.font = `600 34px ${font}`;
  ctx.fillText("Roll no.", W / 2, QR_TOP + QR_BOX + 56);

  let size = 132;
  ctx.fillStyle = BLUE;
  ctx.font = `800 ${size}px ${font}`;
  while (ctx.measureText(rollNo).width > W - 120 && size > 40) {
    size -= 6;
    ctx.font = `800 ${size}px ${font}`;
  }
  ctx.fillText(rollNo, W / 2, QR_TOP + QR_BOX + 56 + 20 + size * 0.8);
}

/** Draws the sticker on a new canvas. */
export async function renderSticker(serial: string, rollNo: string | number, base?: string) {
  const url = deviceQrUrl(serial, base);
  const matrix = await buildMatrix(url);
  const canvas = document.createElement("canvas");
  canvas.width = STICKER_W;
  canvas.height = STICKER_H;
  drawSticker(canvas.getContext("2d")!, matrix, String(rollNo));
  return { canvas, url };
}

/** Makes the PNG and starts the download. */
export async function downloadSticker(serial: string, rollNo: string | number, base?: string) {
  const { canvas } = await renderSticker(serial, rollNo, base);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not create the image.");
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = `astu-qr-${rollNo}-${serial.replace(/[^\w.-]+/g, "_")}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}