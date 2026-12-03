"use client";
import useSWR from "swr";
import { getJson } from "@/lib/api-client";
import type { JournalEntry } from "@/types/state";

export const useJournal = () =>
  useSWR<JournalEntry[]>("/api/journal", getJson, { refreshInterval: 5000 });
