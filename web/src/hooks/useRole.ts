"use client";
import { useSyncExternalStore } from "react";
import type { RoleName } from "@/config/env";
import { DEFAULT_ROLE, readRole, subscribeRole, writeRole } from "@/lib/role-store";

export function useRole(): [RoleName, (r: RoleName) => void] {
  const role = useSyncExternalStore(subscribeRole, readRole, () => DEFAULT_ROLE);
  return [role, writeRole];
}
