export interface Hole { name: string; claimedCm: number; signedCm: number; claimDocHash: string }
export interface Batch {
  batchNo: string; holeId: number; fromCm: number; toCm: number; dispatched: number; received: number;
  dispatchedAt: string; receivedAt: string; certVersions: number;
}
export interface Cert {
  certNo: string; version: number; sampleCount: number; docHash: string;
  qcStandards: number; qcBlanks: number; qcDuplicates: number; qcFailures: number; qcPass: boolean;
  reason: string; issuedAt: string;
}
export interface Conditions { metres: boolean; received: boolean; assayed: boolean; qc: boolean; accepted: boolean }

export interface Summary {
  licenceNo: string; requiredCm: number; amount: string; totalSignedCm: number; totalClaimedCm: number;
  samplesDispatched: number; samplesReceived: number; samplesCertified: number;
  batchesPassing: number; batchCount: number; shiftCount: number; status: number; revision: string;
  escrowFunded: boolean; acceptedAt: string; fundedAt: string; acceptedRevision: string;
  acceptanceDocHash: string; submittedAt: string; parties: Record<string, string>;
  snapshot: { batches: number; passing: number };
}

export interface JournalEntry { kind: number; actor: string; time: string; refA: number; refB: number; docHash: string }

export interface LedgerState {
  chain: { name: string; label: string; explorer: string | null };
  addresses: { ledger: string; token: string; roles: Record<string, string> };
  summary: Summary; conditions: Conditions; holes: Hole[]; batches: Batch[]; certs: Cert[][];
  balances: { escrow: string; company: string };
  record: { address: string; stateHash: string; owner: string | null };
}

export type Envelope<T> = { ok: true; data: T } | { ok: false; error: { code: string; message: string } };
