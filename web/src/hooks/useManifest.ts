"use client";
import useSWR from "swr";
import { getJson } from "@/lib/api-client";
import type { Manifest } from "@/types/manifest";

export const useManifest = () =>
  useSWR<Manifest>("/api/manifest", getJson, { revalidateOnFocus: false });
