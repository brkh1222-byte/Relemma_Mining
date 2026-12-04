"use client";
import { useState } from "react";
import { mutate } from "swr";
import { ApiError, postJson } from "@/lib/api-client";
import type { LedgerState } from "@/types/state";

export interface HolePlan { holeId: number; name: string; onChainCm: number; fileCm: number; newCm: number }
export interface DrillPlan { plan: HolePlan[]; matched: number; docHash: string; fileHoles: number }
type Phase = "idle" | "reading" | "preview" | "signing" | "act" | "done" | "error";

async function upload<T>(file: File, mode: "preview" | "record"): Promise<T> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("mode", mode);
  const j = await (await fetch("/api/drill", { method: "POST", body: fd })).json();
  if (!j.ok) throw new ApiError(j.error.code, j.error.message);
  return j.data as T;
}

/** Upload a drill log, preview it against the chain, then sign it as the contractor. */
export function useDrill() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [plan, setPlan] = useState<DrillPlan | null>(null);
  const [shifts, setShifts] = useState(0);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [actSigned, setActSigned] = useState(false);

  const fail = (e: unknown) => {
    const a = e instanceof ApiError ? e : new ApiError("Error", String(e));
    setError({ code: a.code, message: a.message });
    setPhase("error");
  };

  async function choose(f: File) {
    setFile(f); setError(null); setPhase("reading");
    try { setPlan(await upload<DrillPlan>(f, "preview")); setPhase("preview"); } catch (e) { fail(e); }
  }

  /** Record the metres; when every data condition then holds, the prepared acceptance act is signed. */
  async function sign() {
    if (!file) return;
    setPhase("signing");
    try {
      const r = await upload<{ shifts: number }>(file, "record");
      setShifts(r.shifts);
      const s = await mutate<LedgerState>("/api/state");
      const c = s?.conditions;
      if (c && c.metres && c.received && c.assayed && c.qc && s.summary.status === 1) {
        setPhase("act");
        await postJson("/api/tx", { role: "qp", action: "sign", id: "acceptance" });
        setActSigned(true);
        await mutate("/api/state");
      }
      setPhase("done");
    } catch (e) { fail(e); }
  }

  const reset = () => { setPhase("idle"); setFile(null); setPlan(null); setError(null); setActSigned(false); };
  return { phase, file, plan, shifts, error, actSigned, choose, sign, reset };
}
