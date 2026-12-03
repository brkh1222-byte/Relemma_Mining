export const metres = (cm: number) => (cm / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
export const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
export const shortHash = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;

/** Whole tokens from an 18-decimal integer string. */
export const tokens = (wei: string) => {
  const s = wei.padStart(19, "0");
  const whole = s.slice(0, -18).replace(/^0+(?=\d)/, "");
  return BigInt(whole).toLocaleString("en-US");
};

export const dateTime = (unixSec: string | number) => {
  const n = Number(unixSec);
  return n ? new Date(n * 1000).toISOString().replace("T", " ").slice(0, 16) + " UTC" : "—";
};

export const txUrl = (explorer: string | null, hash: string) => (explorer ? `${explorer}/tx/${hash}` : null);
export const addrUrl = (explorer: string | null, a: string) => (explorer ? `${explorer}/address/${a}` : null);
