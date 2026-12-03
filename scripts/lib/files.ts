import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { keccak256 } from "viem";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const PUBLIC = join(ROOT, "web/public");

/** Write a file under web/public and return its URL path and keccak256 hash. */
export function emit(rel: string, data: string | Uint8Array) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const abs = join(PUBLIC, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, bytes);
  return { file: "/" + rel, docHash: keccak256(bytes) };
}

export function writeAbs(abs: string, data: string | Uint8Array) {
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, data);
}

export const csv = (rows: (string | number)[][]) =>
  rows.map((r) => r.join(",")).join("\n") + "\n";
