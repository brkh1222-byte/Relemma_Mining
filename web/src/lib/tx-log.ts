export interface TxRecord { hash: string; time: number }
const KEY = "relemma.txlog";

export const readLog = (): Record<string, TxRecord> => {
  try { return JSON.parse(window.localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
};

export function remember(keys: string[], rec: TxRecord) {
  const log = readLog();
  keys.forEach((k) => (log[k] = rec));
  window.localStorage.setItem(KEY, JSON.stringify(log));
}
