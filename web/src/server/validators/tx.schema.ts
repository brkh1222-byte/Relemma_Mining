import type { RoleName } from "@/config/env";

export interface TxBody { role: RoleName; action: "sign" | "approveFunding"; id?: string; group?: string; k?: string }

const ROLES = ["contractor", "geologist", "lab", "qp", "investor"];

export class BadInput extends Error {}

/** Parse a JSON body; malformed JSON becomes a 400, not a 500. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new BadInput("malformed JSON");
  }
}

/** Strict parse: unknown roles, actions or extra shapes are rejected. */
export function parseTx(raw: unknown): TxBody {
  const b = raw as Record<string, unknown> | null;
  if (!b || typeof b !== "object") throw new BadInput("body must be an object");
  if (typeof b.role !== "string" || !ROLES.includes(b.role)) throw new BadInput("unknown role");
  if (b.action !== "sign" && b.action !== "approveFunding") throw new BadInput("unknown action");
  const id = typeof b.id === "string" ? b.id : undefined;
  const group = typeof b.group === "string" ? b.group : undefined;
  if (b.action === "sign" && !id && !group) throw new BadInput("id or group required");
  const k = typeof b.k === "string" ? b.k : undefined;
  return { role: b.role as RoleName, action: b.action, id, group, k };
}

export function parseAttempt(raw: unknown): { attempt: string } {
  const b = raw as Record<string, unknown> | null;
  if (!b || typeof b.attempt !== "string") throw new BadInput("attempt required");
  return { attempt: b.attempt };
}
