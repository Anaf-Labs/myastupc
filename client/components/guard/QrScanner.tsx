"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

function cameraMessage(e: unknown) {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Camera access was blocked. Allow the camera for this site in your browser settings, then reload the page.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No camera was found on this device.";
  if (name === "NotReadableError") return "The camera is in use by another app. Close it and try again.";
  return "The camera could not be started.";
}

/**
 * Opens the back camera and looks for a QR code about 10 times a second.
 * Calls onResult once with the text of the first code it reads.
 * Remount it (change its `key`) to start scanning again.
 */
export default function QrScanner({ onResult }: { onResult: (text: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  const [starting, setStarting] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    let found = false;
    let last = 0;

    const tick = (time: number) => {
      raf = requestAnimationFrame(tick);
      const video = videoRef.current, canvas = canvasRef.current;
      if (found || !video || !canvas || video.readyState < video.HAVE_CURRENT_DATA || time - last < 100) return;
      last = time;
      const scale = Math.min(1, 640 / video.videoWidth); // a smaller picture is much faster to search
      const w = Math.round(video.videoWidth * scale), h = Math.round(video.videoHeight * scale);
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, w, h);
      const code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
      if (code?.data) {
        found = true;
        navigator.vibrate?.(80);
        onResultRef.current(code.data);
      }
    };

    (async () => {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setError("The camera only works on a secure (https) page. Open the site with https://, or enter the serial number below.");
        setStarting(false);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (stopped) { stream.getTracks().forEach((t) => t.stop()); return; }
        const video = videoRef.current!;
        video.srcObject = stream;
        await video.play();
        setStarting(false);
        raf = requestAnimationFrame(tick);
      } catch (e) {
        setError(cameraMessage(e));
        setStarting(false);
      }
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop()); // switches the camera light off
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-900">
      <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />
      {starting && !error && <p className="absolute inset-0 grid place-items-center text-sm font-medium text-slate-300">Starting the camera…</p>}
      {error && <p role="alert" className="absolute inset-0 grid place-items-center p-6 text-center text-sm font-medium text-amber-200">{error}</p>}
    </div>
  );
}