import "server-only";
import { createPublicClient, createWalletClient, http, type Chain } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia, bscTestnet, foundry, opBNBTestnet } from "viem/chains";
import { env, type RoleName } from "@/config/env";

export const CHAINS: Record<string, { chain: Chain; label: string }> = {
  local: { chain: foundry, label: "Local" },
  opBNBTestnet: { chain: opBNBTestnet, label: "opBNB testnet" },
  bscTestnet: { chain: bscTestnet, label: "BNB testnet" },
  baseSepolia: { chain: baseSepolia, label: "Base Sepolia" },
};

export const active = CHAINS[env.chain] ?? CHAINS.local;
const transport = () => http(env.rpcUrl(env.chain));

export const publicClient = createPublicClient({ chain: active.chain, transport: transport() });

export function roleAccount(role: RoleName) {
  const key = env.roleKey(role);
  if (!key) throw new Error(`Missing ${role.toUpperCase()}_KEY`);
  return privateKeyToAccount(key);
}

export function walletFor(role: RoleName) {
  return createWalletClient({ account: roleAccount(role), chain: active.chain, transport: transport() });
}

export const explorerUrl = active.chain.blockExplorers?.default.url ?? null;
