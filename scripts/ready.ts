/** Demo shortcut, after `pnpm demo:reset`. Needs `pnpm dev` running.
 *  `ready.ts`        signs every live step: the desk opens ready to approve.
 *  `ready.ts input`  signs only the lab certificate: the drilling metres are entered live on /input. */
const BASE = process.env.WEB_URL ?? "http://localhost:3000";

async function tx(body: Record<string, string>) {
  const res = await fetch(`${BASE}/api/tx`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  const j = await res.json();
  if (j.data?.status !== "success") throw new Error(`${body.role} ${body.id ?? body.group}: ${JSON.stringify(j.error ?? j)}`);
  console.log(`signed: ${body.role} ${body.id ?? body.group} (${j.data.hash})`);
}

const inputMode = process.argv[2] === "input";
if (!inputMode) await tx({ role: "contractor", action: "sign", group: "dh06-final-shifts" });
await tx({ role: "lab", action: "sign", id: "cert-B-06-v1" });
if (inputMode) {
  console.log("ready: open http://localhost:3000/input and upload the drill log");
} else {
  await tx({ role: "qp", action: "sign", id: "acceptance" });
  console.log("ready: open http://localhost:3000 as investor and press Approve");
}
