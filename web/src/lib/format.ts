export const metres = (cm: number) => (cm / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
export const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
export const shortHash = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;

/** Whole tokens from an 18-decimal integer string. */
export const tokens = (wei: string) => {
  const s = wei.padStart(19, "0");
  const whole = s.slice(0, -18).replace(/^0+(?=\d)/, "");
  return BigInt(whole).toLocaleString("en-US");
};

/** Ulaanbaatar time (UTC+8) everywhere on screen. */
export const dateTime = (unixSec: string | number) => {
  const n = Number(unixSec);
  if (!n) return "—";
  const t = new Date(n * 1000).toLocaleString("sv-SE", {
    timeZone: "Asia/Ulaanbaatar", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
  return `${t} (УБ)`;
};

export const txUrl = (explorer: string | null, hash: string) => (explorer ? `${explorer}/tx/${hash}` : null);
export const addrUrl = (explorer: string | null, a: string) => (explorer ? `${explorer}/address/${a}` : null);
