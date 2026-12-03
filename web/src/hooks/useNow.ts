"use client";
import { useEffect, useState } from "react";

/** Current unix seconds, ticking every second (client only; 0 during SSR). */
export function useNow() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}
