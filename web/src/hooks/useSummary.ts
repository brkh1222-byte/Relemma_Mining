"use client";
import useSWR from "swr";
import { getJson } from "@/lib/api-client";
import type { LedgerState } from "@/types/state";

/** The one poll: whole ledger state every 2 seconds. */
export function useSummary() {
  return useSWR<LedgerState>("/api/state", getJson, { refreshInterval: 2000 });
}
