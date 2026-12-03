import { ROLES, account, isLocal, publicClient } from "./env.js";

/** On Anvil, give every demo account 100 ETH (anvil_setBalance). No-op elsewhere. */
export async function fundLocal() {
  if (!isLocal) return;
  for (const r of ROLES) {
    await (publicClient as any).request({
      method: "anvil_setBalance", params: [account(r).address, "0x56bc75e2d63100000"],
    });
  }
  console.log("funded demo accounts on anvil");
}
