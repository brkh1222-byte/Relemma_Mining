export type Role = "contractor" | "geologist" | "lab" | "qp" | "investor";

export interface ManifestItem {
  id: string;
  role: Role;
  action: string;
  phase: "seed" | "live";
  group?: string;
  title: string;
  file: string;
  docHash: `0x${string}`;
  args: Record<string, string | number | boolean>;
}

export interface Manifest {
  meta: {
    licenceNo: string;
    requiredCm: number;
    amount: string;
    holes: { name: string; claimedCm: number }[];
    batches: { batchNo: string; holeId: number; sampleFrom: number; sampleTo: number }[];
  };
  items: ManifestItem[];
}
