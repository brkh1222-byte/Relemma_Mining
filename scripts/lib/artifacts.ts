import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./files.js";
import type { Abi } from "viem";

export function artifact(name: string) {
  const p = join(ROOT, `contracts/out/${name}.sol/${name}.json`);
  const j = JSON.parse(readFileSync(p, "utf8"));
  return { abi: j.abi as Abi, bytecode: j.bytecode.object as `0x${string}` };
}

export interface Deployment {
  chain: string; chainId: number; ledger: `0x${string}`; token: `0x${string}`; deployBlock: number;
}

export const deploymentPath = (chain: string) => join(ROOT, `deployments/${chain}.json`);

export const loadDeployment = (chain: string): Deployment =>
  JSON.parse(readFileSync(deploymentPath(chain), "utf8"));
