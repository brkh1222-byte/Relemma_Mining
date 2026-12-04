import { ledgerAbi } from "@/lib/abi";
import { ATTEMPTS } from "@/lib/attempts";
import { publicClient, roleAccount } from "@/lib/chain";
import { revertName, shortMessage } from "@/lib/errors";
import { loadDeployment, loadManifest } from "@/server/deployment";

/** eth_call only: the refusal comes from the real contract. Nothing is sent. */
export async function runAttempt(id: string) {
  const a = ATTEMPTS.find((x) => x.id === id);
  if (!a) return null;
  const d = loadDeployment();
  const act = loadManifest().items.find((i) => i.id === "acceptance")!;
  const revision = await publicClient.readContract({ address: d.ledger, abi: ledgerAbi, functionName: "revision" });
  const holes = (await publicClient.readContract({ address: d.ledger, abi: ledgerAbi, functionName: "getHoles" })) as readonly { signedCm: number }[];
  try {
    await publicClient.simulateContract({
      account: roleAccount(a.role), address: d.ledger, abi: ledgerAbi,
      functionName: a.fn as never, args: a.args({ accept: act.docHash, revision, signed: holes.map((h) => h.signedCm) }) as never,
    });
    return { refused: false, expected: a.expect, contract: d.ledger };
  } catch (e) {
    return { refused: true, expected: a.expect, error: revertName(e) ?? shortMessage(e), contract: d.ledger };
  }
}
