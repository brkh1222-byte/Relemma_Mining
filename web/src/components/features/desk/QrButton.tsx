"use client";
import { useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { getJson } from "@/lib/api-client";

/** Opens a large QR for the judge's phone page /decide?k=<DEMO_TOKEN>. */
export function QrButton() {
  const [img, setImg] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  async function open() {
    const { token } = await getJson<{ token: string }>("/api/decide-link");
    const u = `${window.location.origin}/decide?k=${encodeURIComponent(token)}`;
    setUrl(u);
    setImg(await QRCode.toDataURL(u, { width: 480, margin: 2 }));
  }
  return (
    <div>
      <Button kind="ghost" onClick={open}>QR</Button>
      {img && (
        <Modal title="QR" onClose={() => setImg(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="QR" className="mx-auto" width={480} height={480} />
          <p className="mt-2 break-all text-center text-sm text-slate-600">{url}</p>
        </Modal>
      )}
    </div>
  );
}
