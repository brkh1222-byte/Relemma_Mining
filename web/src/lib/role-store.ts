import type { RoleName } from "@/config/env";

const KEY = "relemma.role";
const EVENT = "relemma-role";
export const DEFAULT_ROLE: RoleName = "investor";

export function readRole(): RoleName {
  const v = typeof window === "undefined" ? null : window.localStorage.getItem(KEY);
  return (v as RoleName) || DEFAULT_ROLE;
}

export function writeRole(r: RoleName) {
  window.localStorage.setItem(KEY, r);
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeRole(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
