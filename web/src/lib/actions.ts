import "server-only";
import { loadDeployment, loadManifest } from "@/server/deployment";
import { publicClient } from "@/lib/chain";
import { ledgerAbi } from "@/lib/abi";
import { certArgs, shiftInput } from "@/lib/call-args";
import type { TxBody } from "@/server/validators/tx.schema";

export interface Call { functionName: string; args: unknown[]; contract: "ledger" }

/** Whitelist: the only calls the server will sign. Inbox items come from the manifest. */
export async function buildCall(b: TxBody): Promise<Call> {
  if (b.action === "approveFunding") {
    if (b.role !== "investor") throw new Error("Only the investor can approve funding");
    return { contract: "ledger", functionName: "approveFunding", args: [] };
  }
  const items = loadManifest().items.filter(
    (i) => i.phase === "live" && i.role === b.role && (b.id ? i.id === b.id : i.group === b.group),
  );
  if (items.length === 0) throw new Error("No such live document for this role");
  const first = items[0];
  if (first.action === "recordShifts")
    return { contract: "ledger", functionName: "recordShifts", args: [items.map(shiftInput)] };
  if (first.action === "issueCertificate")
    return { contract: "ledger", functionName: "issueCertificate", args: certArgs(first) };
  if (first.action === "acceptMilestone") {
    const revision = await publicClient.readContract({
      address: loadDeployment().ledger, abi: ledgerAbi, functionName: "revision",
    });
    return { contract: "ledger", functionName: "acceptMilestone", args: [revision, first.docHash] };
  }
  throw new Error(`Action not allowed: ${first.action}`);
}
