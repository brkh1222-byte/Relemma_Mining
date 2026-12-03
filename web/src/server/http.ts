import { NextResponse } from "next/server";

/** JSON that survives bigint values (sent as strings). */
const safe = (data: unknown) =>
  JSON.parse(JSON.stringify(data, (_, v) => (typeof v === "bigint" ? v.toString() : v)));

export const ok = (data: unknown) => NextResponse.json({ ok: true, data: safe(data) });

export const fail = (code: string, message: string, status = 400) =>
  NextResponse.json({ ok: false, error: { code, message } }, { status });
