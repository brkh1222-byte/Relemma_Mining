import "server-only";
/** The only file that reads process.env. Server-side only (holds role keys). */
export type RoleName = "contractor" | "geologist" | "lab" | "qp" | "investor";

const rpc: Record<string, string | undefined> = {
  local: process.env.RPC_URL_LOCAL,
  opBNBTestnet: process.env.RPC_URL_OPBNB_TESTNET,
  bscTestnet: process.env.RPC_URL_BSC_TESTNET,
  baseSepolia: process.env.RPC_URL_BASE_SEPOLIA,
};

export const env = {
  demoToken: process.env.DEMO_TOKEN,
  chain: process.env.NEXT_PUBLIC_CHAIN ?? "local",
  rpcUrl: (chain: string) => rpc[chain] || undefined,
  roleKey: (role: RoleName) => process.env[`${role.toUpperCase()}_KEY`] as `0x${string}` | undefined,
};
