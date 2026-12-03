"use client";
import { useState } from "react";
import { hashUrl, sameHash } from "@/lib/verify";
import { mnVerify } from "@/lib/mn-verify";

/** Re-hash the file in the browser and compare with the hash stored on-chain. */
export function VerifyButton({ file, expected }: { file: string; expected: string }) {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "bad">("idle");
  async function run() {
    setState("busy");
    try {
      setState(sameHash(await hashUrl(file), expected) ? "ok" : "bad");
    } catch {
      setState("bad");
    }
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button onClick={run} className="rounded border border-slate-400 px-2 py-0.5 text-base hover:bg-slate-50">
        {state === "busy" ? mnVerify.checking : mnVerify.button}
      </button>
      {state === "ok" && <span className="font-semibold text-teal-700">{mnVerify.ok}</span>}
      {state === "bad" && <span className="font-semibold text-red-700">{mnVerify.bad}</span>}
    </span>
  );
}
