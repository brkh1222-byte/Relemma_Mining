import { publicClient, wallet } from "./env.js";
import type { Abi } from "viem";
import type { Role } from "./types.js";

/** Send one transaction as `role`, wait for the receipt, fail loudly on revert. */
export async function send(
  role: Role | "deployer", address: `0x${string}`, abi: Abi, functionName: string, args: unknown[] = [],
) {
  const w = wallet(role);
  const { request } = await publicClient.simulateContract({
    account: w.account, address, abi, functionName, args,
  });
  const hash = await w.writeContract(request);
  const r = await publicClient.waitForTransactionReceipt({ hash });
  if (r.status !== "success") throw new Error(`${functionName} reverted (${hash})`);
  return r;
}
