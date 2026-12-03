import { env } from "@/config/env";
import deployments from "../../data/deployments.json";
import manifestJson from "../../data/manifest.json";
import type { Manifest } from "@/types/manifest";

export interface Deployment { ledger: `0x${string}`; token: `0x${string}`; deployBlock: number }

/** Data is bundled from web/data (written by `pnpm demo:reset`), so the deployed app is self-contained. */
export function loadDeployment(): Deployment {
  const d = (deployments as Record<string, Deployment>)[env.chain];
  if (!d) throw new Error(`No deployment for chain "${env.chain}". Run pnpm demo:reset and redeploy.`);
  return d;
}

export const loadManifest = () => manifestJson as unknown as Manifest;
