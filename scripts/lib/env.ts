import { existsSync } from "node:fs";
import { join } from "node:path";
import { createPublicClient, createWalletClient, http, type Chain } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia, bscTestnet, foundry, opBNBTestnet } from "viem/chains";
import { ROOT } from "./files.js";
import type { Role } from "./types.js";

const envFile = join(ROOT, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const CHAINS: Record<string, { chain: Chain; rpcVar: string }> = {
  local: { chain: foundry, rpcVar: "RPC_URL_LOCAL" },
  opBNBTestnet: { chain: opBNBTestnet, rpcVar: "RPC_URL_OPBNB_TESTNET" },
  bscTestnet: { chain: bscTestnet, rpcVar: "RPC_URL_BSC_TESTNET" },
  baseSepolia: { chain: baseSepolia, rpcVar: "RPC_URL_BASE_SEPOLIA" },
};

export const CHAIN_NAME = process.env.NEXT_PUBLIC_CHAIN ?? "local";
const cfg = CHAINS[CHAIN_NAME];
if (!cfg) throw new Error(`Unknown NEXT_PUBLIC_CHAIN: ${CHAIN_NAME}`);

export const chain = cfg.chain;
export const isLocal = CHAIN_NAME === "local";
const url = process.env[cfg.rpcVar] || undefined; // empty -> chain default RPC
export const publicClient = createPublicClient({ chain, transport: http(url) });

export const ROLES: (Role | "deployer")[] = ["deployer", "contractor", "geologist", "lab", "qp", "investor"];

export function account(role: Role | "deployer") {
  const key = process.env[`${role.toUpperCase()}_KEY`];
  if (!key) throw new Error(`Missing ${role.toUpperCase()}_KEY in .env.local`);
  return privateKeyToAccount(key as `0x${string}`);
}

export function wallet(role: Role | "deployer") {
  return createWalletClient({ account: account(role), chain, transport: http(url) });
}
