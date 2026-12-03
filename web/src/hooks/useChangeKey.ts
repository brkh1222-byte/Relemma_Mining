"use client";
import { useState } from "react";

/** Counter that bumps whenever `value` changes (not on first render). Used to replay an animation. */
export function useChangeKey(value: unknown) {
  const [prev, setPrev] = useState(value);
  const [n, setN] = useState(0);
  if (prev !== value) {
    setPrev(value);
    setN(n + 1);
  }
  return n;
}
