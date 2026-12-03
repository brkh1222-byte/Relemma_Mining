"use client";
import { useState } from "react";
import { mutate } from "swr";
import type { RoleName } from "@/config/env";
import { ApiError, postJson } from "@/lib/api-client";
import { remember } from "@/lib/tx-log";

export interface TxResult { hash: string; status: string; blockNumber: string; blockTime: string }
type Body = { action: "sign"; id?: string; group?: string } | { action: "approveFunding"; k?: string };

/** Send one signed transaction via the server. One pending tx per hook. */
export function useTx(role: RoleName) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [result, setResult] = useState<TxResult | null>(null);

  async function send(body: Body, logKeys: string[] = []) {
    if (pending) return null;
    setPending(true);
    setError(null);
    try {
      const r = await postJson<TxResult>("/api/tx", { role, ...body });
      remember(logKeys, { hash: r.hash, time: Number(r.blockTime) }); // block time, not browser time
      setResult(r);
      await mutate("/api/state");
      return r;
    } catch (e) {
      const a = e instanceof ApiError ? e : new ApiError("TxError", String(e));
      setError({ code: a.code, message: a.message });
      return null;
    } finally {
      setPending(false);
    }
  }
  return { send, pending, error, result };
}
