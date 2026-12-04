import "server-only";
import { keccak256 } from "viem";
import { ledgerAbi } from "@/lib/abi";
import { publicClient, walletFor } from "@/lib/chain";
import { revertName, shortMessage } from "@/lib/errors";
import { loadDeployment } from "@/server/deployment";
import { invalidateState } from "@/server/services/state.service";
import { TxFailure } from "@/server/services/tx.service";
import { parseDrillLog } from "./drill-parse";

const SHIFT_CM = 1000; // one shift report per 10 m of new core

export interface HolePlan { holeId: number; name: string; onChainCm: number; fileCm: number; newCm: number }

/** Compare the uploaded drill log with the contractor's metres already on-chain. */
export async function planDrill(fileName: string, bytes: Uint8Array) {
  const depths = await parseDrillLog(fileName, bytes);
  const holes = (await publicClient.readContract({
    address: loadDeployment().ledger, abi: ledgerAbi, functionName: "getHoles",
  })) as readonly { name: string; signedCm: number }[];
  const plan: HolePlan[] = holes.map((h, holeId) => {
    const fileCm = depths.get(h.name) ?? 0;
    return { holeId, name: h.name, onChainCm: h.signedCm, fileCm, newCm: Math.max(0, fileCm - h.signedCm) };
  });
  const matched = plan.filter((p) => p.fileCm > 0).length;
  return { plan, matched, docHash: keccak256(bytes), fileHoles: depths.size };
}

/** Sign the new metres as the drilling contractor: contiguous shift records, one per 10 m. */
export async function recordDrill(fileName: string, bytes: Uint8Array) {
  const { plan, docHash } = await planDrill(fileName, bytes);
  const now = new Date();
  const date = Number(now.toISOString().slice(0, 10).replaceAll("-", ""));
  const shifts = plan.filter((p) => p.newCm > 0).flatMap((p) => {
    const out = [];
    for (let from = p.onChainCm, n = 1; from < p.fileCm; from += SHIFT_CM, n++)
      out.push({ holeId: p.holeId, date, shiftNo: n, fromCm: from, toCm: Math.min(from + SHIFT_CM, p.fileCm), docHash });
    return out;
  });
  if (shifts.length === 0) throw new TxFailure("NothingNew", "Шинэ метр алга: бүх метр аль хэдийн бүртгэгдсэн");
  const wallet = walletFor("contractor");
  try {
    const { request } = await publicClient.simulateContract({
      account: wallet.account, address: loadDeployment().ledger, abi: ledgerAbi,
      functionName: "recordShifts", args: [shifts] as never,
    });
    const hash = await wallet.writeContract(request);
    const r = await publicClient.waitForTransactionReceipt({ hash });
    invalidateState();
    return { hash, status: r.status, shifts: shifts.length, plan, docHash };
  } catch (e) {
    throw new TxFailure(revertName(e) ?? "TxError", shortMessage(e));
  }
}
