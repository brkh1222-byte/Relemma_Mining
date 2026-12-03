"use client";
import { useState } from "react";
import { ApiError, postJson } from "@/lib/api-client";

export interface AttemptResult { refused: boolean; error?: string; expected?: string; contract: string }

export function useAttempt() {
  const [running, setRunning] = useState<string | null>(null);
  const [result, setResult] = useState<(AttemptResult & { id: string }) | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  async function run(id: string) {
    setRunning(id);
    setFailure(null);
    try {
      setResult({ ...(await postJson<AttemptResult>("/api/attempt", { attempt: id })), id });
    } catch (e) {
      setFailure(e instanceof ApiError ? e.message : String(e));
    } finally {
      setRunning(null);
    }
  }
  return { run, running, result, failure };
}
