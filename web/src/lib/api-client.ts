import type { Envelope } from "@/types/state";

export class ApiError extends Error {
  constructor(public code: string, message: string) { super(message); }
}

async function unwrap<T>(res: Response): Promise<T> {
  const j = (await res.json()) as Envelope<T>;
  if (!j.ok) throw new ApiError(j.error.code, j.error.message);
  return j.data;
}

export const getJson = <T>(url: string) => fetch(url).then((r) => unwrap<T>(r));

export const postJson = <T>(url: string, body: unknown) =>
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
    .then((r) => unwrap<T>(r));
