import { BaseError, ContractFunctionRevertedError } from "viem";

/** Custom error name of a contract revert, or null for any other failure. */
export function revertName(e: unknown): string | null {
  if (!(e instanceof BaseError)) return null;
  const r = e.walk((x) => x instanceof ContractFunctionRevertedError);
  if (r instanceof ContractFunctionRevertedError) return r.data?.errorName ?? r.reason ?? "Revert";
  return null;
}

export const shortMessage = (e: unknown) =>
  e instanceof BaseError ? e.shortMessage : e instanceof Error ? e.message : "Unknown error";
