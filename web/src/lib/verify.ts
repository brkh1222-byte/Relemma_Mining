import { keccak256 } from "viem";

export const hashBytes = (buf: ArrayBuffer) => keccak256(new Uint8Array(buf));
export const sameHash = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Fetch a file and keccak256 its bytes in the browser. */
export async function hashUrl(url: string) {
  const res = await fetch(url);
  return hashBytes(await res.arrayBuffer());
}
