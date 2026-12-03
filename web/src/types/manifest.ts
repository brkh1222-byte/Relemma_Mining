import type { RoleName } from "@/config/env";

export interface ManifestItem {
  id: string;
  role: RoleName;
  action: string;
  phase: "seed" | "live";
  group?: string;
  title: string;
  file: string;
  docHash: `0x${string}`;
  args: Record<string, string | number | boolean>;
}

export interface Manifest {
  meta: { licenceNo: string; requiredCm: number; amount: string };
  items: ManifestItem[];
}
