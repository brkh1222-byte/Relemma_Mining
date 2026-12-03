import { env } from "@/config/env";
import { ledgerAbi } from "@/lib/abi";
import { buildCall } from "@/lib/actions";
import { publicClient, walletFor } from "@/lib/chain";
import { revertName, shortMessage } from "@/lib/errors";
import { loadDeployment } from "@/server/deployment";
import { invalidateState } from "@/server/services/state.service";
import type { TxBody } from "@/server/validators/tx.schema";

export class TxFailure extends Error {
  constructor(public code: string, message: string) { super(message); }
}

/** Simulate (decodes custom errors), sign with the role key, wait for the receipt. */
export async function sendTx(body: TxBody) {
  if (body.k !== undefined && body.k !== env.demoToken) throw new TxFailure("BadToken", "bad token");
  const call = await buildCall(body).catch((e) => { throw new TxFailure("NotAllowed", e.message); });
  const wallet = walletFor(body.role);
  try {
    const { request } = await publicClient.simulateContract({
      account: wallet.account, address: loadDeployment().ledger, abi: ledgerAbi,
      functionName: call.functionName as never, args: call.args as never,
    });
    const hash = await wallet.writeContract(request);
    const r = await publicClient.waitForTransactionReceipt({ hash });
    invalidateState();
    const block = await publicClient.getBlock({ blockNumber: r.blockNumber });
    return { hash, status: r.status, blockNumber: r.blockNumber, blockTime: block.timestamp };
  } catch (e) {
    throw new TxFailure(revertName(e) ?? "TxError", shortMessage(e));
  }
}
