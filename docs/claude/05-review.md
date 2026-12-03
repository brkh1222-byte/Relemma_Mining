# Step 5 review: Relemma prototype (P0 + P1, local chain)

Reviewer: independent `reviewer` agent, 2026-12-03. Spec: `docs/claude/02-spec-and-plan.md` + `00-decisions.md`.
Scope reviewed: P0 (phases 0-6, 10.9) and P1 (/decide, /record + WorkRecord, Verify + /verify, impact).
Not built by design: testnet + Vercel deploy (phase 7), explorer verification, P2.

## Verdict: SHIP (for the built scope)

Nothing blocks the pitch on the local chain. Do the "before phase 7" items before testnet rehearsal.

## Commands run

| Check | Result |
|---|---|
| `forge test` | 31/31 pass, 7 suites |
| `forge build --sizes` | MilestoneLedger 17,279 B runtime (7,297 B margin). Lint warnings only (WorkRecord zero-check, `_mint`). |
| `pnpm exec tsc --noEmit` | Clean after `next build`. On a clean tree it fails: `Cannot find name 'LayoutProps'` (Next generates it). |
| `pnpm lint` | Clean |
| `pnpm build` | OK, 15 routes |
| Bundle scan `.next/static` | 0 hits for all six keys, DEMO_TOKEN, RPC URLs, APP_URL. 0 strings of 0x+64 hex. |
| `pnpm demo:reset` (anvil) | All 14 seed assertions + doc-hash check OK |
| `scripts/walkthrough.ts` (`pnpm exec tsx`, needs dev server) | 26/26 PASS |
| Negative check (eth_call `acceptMilestone` as qp, current revision) | Reverts `0x936ac6b8` = `ConditionsNotMet()` |
| Extra probes after Funded | recordShifts -> `MilestoneClosed`; approve -> `WrongStatus`; seed id -> `NotAllowed`; extra `args` ignored; geologist approve -> 403 |
| Cleanup | Final `demo:reset` done, anvil + dev stopped, `web/.next` removed |

## Acceptance walkthrough (section 11)

| Step | Status | Evidence |
|---|---|---|
| 0 demo:reset, assertions | PASS | `scripts/lib/seed-assert.ts`; run output |
| 1 status amber, rows 2 met only, 2 discrepancies + 1 notice, approve disabled | PASS (data) | walkthrough "step 1" cond `01000`; `lib/derive.ts` `pill`, `discrepancies`, `approveBlock` |
| 2 B-03 versions: v2 valid + reason, v1 superseded, openable | PASS (code) | `VersionHistory.tsx`; `/api/cert-tx?batchId=2` returns v1, v2 tx hashes |
| 2a geologist dispatch 400-450 m refused | PASS | attempt `dispatch-undrilled` -> `SamplesBeyondSignedDepth` |
| 2b qp signs early refused | PASS | attempt `sign-early` -> `ConditionsNotMet` |
| 3 contractor signs 6 shifts in one tx | PASS | walkthrough "step 3", totalSignedCm 305000 |
| 4 lab issues B-06 | PASS | walkthrough "step 4/5" |
| 5 rows 1-4 met, status blue, approve shows `Акт баталгаажаагүй` | PASS | cond `11110`; `approveBlock` returns `actUnsigned` |
| 6 qp signs act -> ReadyToFund | PASS | walkthrough "step 6" |
| 7 approve -> Funded, exact amount moves | PASS | walkthrough "step 7" balance deltas |
| 8 /record with totals, signers, token id | PASS | token 1 owner = company; `/record` 200 |
| 9 /verify tampered vs real | PASS (hash logic) | walkthrough verify checks; DOM drop not exercised |
| Negative check | PASS | eth_call above; `ItemCard` disabled via `blocked` |

## Contract rules (section 7)

| Rule | Status | Evidence |
|---|---|---|
| Roles on every write | PASS | `LedgerStorage.sol:39` `onlyRole`; `LedgerAuth.t.sol` (4 tests) |
| Contiguous shifts | PASS | `LedgerRecords.sol:24`; `test_shiftGapReverts`, `test_shiftOverlapReverts` |
| `_touch` bumps revision, reopens ReadyToFund | PASS | `LedgerStorage.sol:55`; `test_newCertAfterAcceptanceReopens` |
| Revision binding | PASS | `LedgerMilestone.sol:42`; `test_acceptRevertsOnStaleRevision` |
| MilestoneClosed after Funded | PASS | `notClosed` on all 5 record writers; `test_funded_blocksAllRecordWrites` |
| Custom errors (8 named) | PASS | `LedgerErrors.sol` (+6 extra input errors, all mapped in `mn-errors.ts`) |
| Conditions / dataConditionsMet | PASS | `LedgerViews.sol:8`, `LedgerMilestone.sol:9` |
| Cert versioning totals, v1 readable, reason | PASS | `LedgerSamples.sol:47-57`; `LedgerCerts.t.sol` |
| DepthMismatch only on difference, refB flag | PASS | `LedgerRecords.sol:43-47`; `LedgerRecords.t.sol` |
| Dispatch <= signed depth | PASS | `LedgerSamples.sol:11` |
| Full scenario test (11), cheat tests (12) | PASS | `LedgerScenario.t.sol`, `LedgerCheat.t.sol` |
| WorkRecord: only ledger mints, non-transferable, id 1 to company, state hash | PASS | `WorkRecord.sol`, `LedgerMilestone.sol:53`; `LedgerRecordToken.t.sol` |
| Events typed, actor indexed | PASS | `LedgerEvents.sol` |

## Server signing (section 9)

| Item | Status | Evidence |
|---|---|---|
| Whitelist; client sends only id/group for inbox items | PASS | `lib/actions.ts:15` filters `phase === "live"` + role; extra body fields dropped by `tx.schema.ts` |
| Keys server-only | PASS | only `config/env.ts` reads `process.env`; client files import only `type RoleName` |
| No key / RPC in client bundle | PASS | bundle scan above |
| Revert decoded to error name, Mongolian map | PASS | `lib/errors.ts`, `lib/mn-errors.ts` |
| `maxDuration = 30` | PASS | `api/tx/route.ts:5` |
| Button disabled while pending | PASS | `useTx.ts:18`, `ItemCard.tsx`, `DecisionBlock.tsx` |

## UI (section 10)

| Item | Status | Evidence |
|---|---|---|
| Mongolian strings, role labels | PASS | `lib/mn*.ts` match spec text |
| Status pill mapping (10.3) | PASS | `lib/derive.ts:10` (amber/blue/teal/navy) |
| "Not yet on-chain" (10.4) | PASS | `lib/inbox.ts:7` uses signedCm >= toCm, certVersions >= version, status >= 2 |
| Grouped card, `6 тайланд гарын үсэг зурах` | PASS | `inbox.ts cards`, `mn.signMany` |
| QP checklist + blocked reason | PASS | `WorkspacePage.tsx` |
| Attempts panel, eth_call only, footer line, neutral when allowed | PASS | `attempt.service.ts`, `AttemptsPanel.tsx` |
| /decide token, five ticks, ready gating | PASS (see finding 1) | `DecideCard.tsx`, `tx.service.ts:16` |
| QR button | PASS (code) | `QrButton.tsx` |
| Impact counters = 3 discrepancies, docs > 100 | PASS | `lib/impact.ts`; walkthrough |
| 100-line rule | PASS | largest file 86 non-blank lines (`LedgerFlow.t.sol`) |
| STRUCTURE.md layout | PASS with minor deviations (finding 7) | |

## Findings

### Must fix before the pitch

None.

### Before phase 7 (testnet rehearsal)

2. `web/src/server/services/certtx.service.ts:12` uses `eth_getLogs` from deployBlock to latest. Spec section 6 says avoid getLogs; opBNB public RPCs cap block ranges, and opBNB makes many blocks per hour. Failure is graceful (version history loses tx links only). Fix: chunk the range, or catch and return `{}`, or store tx hashes at seed time.
3. `contracts/foundry.toml` `evm_version = "cancun"`. Confirm opBNB testnet accepts the bytecode during the phase 0 RPC check. Fallback: `shanghai`.

### Nice to have

1. Security, `/api/decide-link` + `/api/tx` approve without `k` (`tx.service.ts:16`, `api/decide-link/route.ts:6`). The token is checked only when sent, and anyone can read it from `/api/decide-link`. So it gives no protection. Assessment against spec: 10.10 says the server checks `k`, so the letter is not met. But by design `/api/tx` signs any whitelisted step for any role with no auth (role is client state), and the desk approve has no token. Section 13 accepts this risk: whitelist limits damage to scripted steps, PIN is P2, share URL only at pitch, reset at 12:15. Not a pitch blocker. Real protection needs the P2 PIN on all POST routes and on decide-link. If no PIN, say in the deck that write access is open for the demo.
4. `web/src/app/api/tx/route.ts:13`: malformed JSON returns 500 `ServerError`. Should be 400 `BadInput`. Same in `api/attempt/route.ts`.
5. `AttemptsPanel.tsx`: the red banner always shows the scripted reason, even when the contract refused with a different error (for example `MilestoneClosed` after funding). Show the scripted text only when `result.error` equals the attempt's `expect`.
6. `QrButton.tsx:12`: no error handling. If `DEMO_TOKEN` is unset the click does nothing (unhandled rejection).
7. STRUCTURE.md: `lib/chain.ts` and `lib/actions.ts` are server-only but live in `lib/`; `api/decide-link/route.ts` reads env directly (no service); `VersionHistory.tsx`, `QrButton.tsx` and `ui/VerifyButton.tsx` fetch without a hook. Add `import "server-only"` to `config/env.ts`, `lib/chain.ts`, `lib/actions.ts`.
8. `tsc --noEmit` fails on a clean tree until Next type generation runs. Add a `typecheck` script: `next typegen && tsc --noEmit`.
9. Times show as UTC (`lib/format.ts dateTime`). Ulaanbaatar time (UTC+8) reads better on stage.
10. `RecordedList` uses localStorage time (`Date.now()`) not block time (spec 10.4).
11. `mn-desk.ts holeGap`: prints `-180`; spec uses `−180`. Cosmetic.
12. `contracts/lib` is vendored (845 files, 13 MB), not git submodules. Fine to commit; submodules are lighter.

### Spec deviations accepted (not defects)

- Reads go through server `/api/state` (1 s cache) instead of a browser viem client. Better: no RPC URL in the client.
- Deployment and manifest are bundled from `web/data` at build. Dev hot-reloads after reset (verified); production needs a redeploy after reset (matches section 13).
- Extra routes not in spec: `/api/state`, `/api/journal`, `/api/manifest`, `/api/cert-tx`, `/api/decide-link`. Extra errors `UnknownId`, `InvalidInput`, `AlreadyDone`, `NotReceived`, `EscrowMissing`, `TransferFailed`. Ledger constructor takes a third arg `recordUrl` and deploys WorkRecord itself.
- Under the disabled button at start the text says 4 unmet conditions, not the spec example's 3. The spec's own start state has 4 unmet rows, so the code is right.

## Secrets and git hygiene

- `.env.local` and `web/.env.local` (symlink) ignored by `.env*`; `.env.example` not ignored, names only, no values.
- Scan of all 324 commit candidates (excluding `contracts/lib`, `node_modules`, lockfile): 0x+64-hex strings only in `data/manifest.json`, `data/trees/*`, `web/data/*` (doc hashes, Merkle data). No key-like context.
- `deployments/local.json` and `web/data/` are fine to commit (addresses, manifest, trees). After the final reset they match a fresh Anvil run.
- `demo/tampered/` is outside `web/public` as the spec asks.

## Could not verify

- Visual UI in a browser: colours, Fira Sans Cyrillic, row flash, modals, role-bar navigation, /decide on a phone, QR scan, drag-and-drop on /verify (hash logic was verified).
- Direct comparison of `.env.local` key values against commit candidates (permission denied for that read). Bundle comparison did run: 0 hits.
- Testnet behaviour (not deployed by design).
