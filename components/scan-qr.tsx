"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { IScannerControls } from "@zxing/browser";
import { passTokenFromScan } from "@/lib/pass";

function cameraMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Camera permission is blocked. Allow the camera, or choose a picture of the code.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No camera was found. Choose a picture of the code.";
  }
  return "The camera could not start. Choose a picture of the code.";
}

function Scanner({ onClose }: { onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleId = useId();
  const [message, setMessage] = useState("Point the camera at a Summit pass.");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let stopped = false;
    let controls: IScannerControls | null = null;
    let last = "";
    const video = videoRef.current;
    (async () => {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (stopped || !video) return;
      try {
        controls = await new BrowserQRCodeReader().decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          video,
          (result, _error, active) => {
            if (stopped || !result) return;
            const text = result.getText();
            if (text === last) return;
            last = text;
            const token = passTokenFromScan(text);
            if (!token) {
              setMessage("That code is not a Summit pass. Try again.");
              return;
            }
            stopped = true;
            active.stop();
            window.location.assign(`/pass/${encodeURIComponent(token)}`);
          },
        );
      } catch (error) {
        if (!stopped) setMessage(cameraMessage(error));
      }
    })();
    return () => {
      stopped = true;
      controls?.stop();
      const stream = video?.srcObject;
      if (stream instanceof MediaStream) stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function onPicture(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setMessage("Reading that picture…");
    const url = URL.createObjectURL(file);
    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const result = await new BrowserQRCodeReader().decodeFromImageUrl(url);
      const token = passTokenFromScan(result.getText());
      if (!token) {
        setMessage("That picture is not a Summit pass.");
        return;
      }
      window.location.assign(`/pass/${encodeURIComponent(token)}`);
    } catch {
      setMessage("No QR code was found in that picture.");
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  }

  return (
    <div className="modal on" role="presentation" onClick={onClose}>
      <div className="sheet scan" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(event) => event.stopPropagation()}>
        <h2 id={titleId}>Scan a pass</h2>
        <p className="lead">{message}</p>
        <video ref={videoRef} muted playsInline />
        <div className="row" style={{ marginTop: 12 }}>
          <label className="btn file">
            Choose a picture
            <input type="file" accept="image/*" capture="environment" disabled={busy} onChange={(event) => onPicture(event.target.files?.[0])} />
          </label>
          <button type="button" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export function ScanQrButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>Scan QR</button>
      {open && <Scanner onClose={() => setOpen(false)} />}
    </>
  );
}
