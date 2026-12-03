# Relemma: build plan and spec for the hackathon final

**Audience:** the teammate (plus AI coding agent) who builds the prototype.
**Written:** Thu 3 Dec 2026, from the submitted proposal, the hackathon rules page, the agenda, and an interview with Berkh.

---

## 1. What we must deliver, and when

| Item | Fact (source: hackathon app) |
|---|---|
| Final | **Fri 4 Dec, 13:00–17:00, TenGer TV**. Eight teams. Awards on Sat 5 Dec, 14:00, Blue Sky Tower. |
| Format | **10 minutes, 6–8 slides, a running prototype, then judges' questions.** English and Mongolian. |
| Judges | Ж.Дашням (Global MPC), Г.Хүрэлтулга (product development manager, TenGer TV), Ганхуяг. |
| Prize | ₮3M first place, ₮2M second place. One team each. |
| Dev Day | Today until 20:00, IT Park, 2nd floor, room 211. Mentors from Global MPC are there. |

> **Check with the organisers:** the hackathon page says the final is on 12/03, the agenda says Fri 4 Dec 13:00. This plan assumes the agenda is right. Also ask for our slot in the running order and how the laptop connects to the screen.

**What the rules ask us to show** (from "Юу үзүүлэх вэ?"):

1. Briefly, how the user does this job today.
2. One example, start to finish, on the running prototype: what a user enters, who verifies it, what the next party sees, and what decision they make.
3. At the end: which parts really work, which data or actions are simulated, and what a pilot with a mine or partner needs.
4. One metric that fits our problem, compared with today.

**What the judges score:**

| # | Criterion | What it means for the build |
|---|---|---|
| 1 | Problem and user | The investor's decision screen must make the need obvious without explanation. |
| 2 | RWA and blockchain use | Licence → hole → sample → certificate links must be visible, with who signed each record and why the parties share the ledger. |
| 3 | Technical execution | The core action must run live. Real contracts, real signatures, real state change. |
| 4 | Impact | Live counters in the app, next to a stated baseline for today's manual process. |

---

## 2. The product in one paragraph

An investor funds an exploration company in tranches. Each tranche depends on work: for example, 3,000 m of drilling with all core samples assayed by an accredited lab. Today the investor's adviser reconciles emails, spreadsheets and PDFs by hand for weeks. In Relemma, each party that did the work records it and signs it with its own key: the drilling contractor signs metres, the company geologist signs sample dispatches, the lab signs receipts and certificates, the independent geologist signs the acceptance act. A smart contract checks the milestone conditions against those signed records. The investor opens one screen, sees each condition, each discrepancy and the valid version of each certificate, and releases the tranche.

---

## 3. Decisions already made (do not reopen)

| Topic | Decision |
|---|---|
| Builder | One developer with an AI coding agent. |
| Stack | Solidity + Foundry. Next.js (App Router, TypeScript), Tailwind, viem. |
| Chain | Public EVM testnet (default Base Sepolia) **plus** an identical local Anvil chain as fallback. Chain is chosen by config. |
| Signing on stage | In-app role switcher. Five demo keys. Every action is a real on-chain transaction signed by that role's key. No wallet popups. |
| Key custody | Keys live in server env vars. The browser calls a server route; the server signs. |
| Demo data | Pre-seeded by script. Three discrepancies are staged. The fixes happen live. |
| Truth rule | Only the contractor's signed metres count. The company's claim is stored only to show the gap. |
| Granularity | One record per shift, one per sample batch (with a Merkle root of sample IDs), one per certificate version. |
| Funding | A mock stablecoin (`mMNT`) sits in escrow. Investor approval releases it to the company on-chain. |
| Independent geologist | The acceptance transaction reverts until all data conditions pass. The geologist signs a specific ledger revision. Any later change reopens the milestone. |
| QA/QC | Each certificate carries QC counts and a pass flag. The milestone requires every batch to have a valid, passing certificate. |
| Read path | Directly from the chain. No database, no indexer. |
| Documents | Real generated files behind each hash, plus a Verify button that re-hashes the file in the browser. |
| UI language | Mongolian only. Code, contract names and generated lab documents are in English. |
| Layout | One app window. A coloured role bar on top shows who is acting. |
| Investor actions | Approve only. The button is disabled and lists the unmet conditions. |
| Impact | Live counters on the investor screen, next to a stated manual baseline. |

---

## 4. Scope and priorities

**P0: must work on stage.** If P0 is not done by Fri 09:00, cut everything else.

- `MilestoneLedger` and `MockMNT` contracts with tests.
- Seed script that produces the starting state on any chain.
- Role bar and server signing route.
- Investor decision desk: five conditions, discrepancy list, gated approve button, escrow release.
- Role workspace: inbox of documents waiting for signature, sign-and-record button.
- Certificate version history (v1 superseded, v2 valid, reason, who, when).
- Deployed on testnet with explorer links, and running locally on Anvil.

**P1: build if P0 is done by Thu midnight.**

- Verify button and drop zone (re-hash a file, compare with chain).
- Impact counters.
- Ledger timeline with the EPCIS view.
- Sample lookup (sample ID → hole, interval, batch, valid certificate version, result).
- Contract verified on the block explorer.

**P2: only if everything above is finished and rehearsed.**

- Manual entry form for a new shift record.
- PIN gate on the deployed URL.
- Mongolian acceptance act PDF with an embedded Cyrillic font.

**Out of scope:** real bank transfer, lab system (LIMS) integration, user accounts, multiple licences or milestones, mobile layout, English UI.

---

## 5. Demo dataset

Everything is fictional and labelled as such in the UI (`ЖИШЭЭ ӨГӨГДӨЛ` badge).

**Licence:** `XV-999001` (fictional). **Milestone 1** conditions: at least 3,000 m drilled, all dispatched samples received and assayed, every certificate valid and QC-passed, acceptance act signed. **Tranche 2:** 1,500,000,000 mMNT.

| Hole | Depth claimed by company (m) | Contractor-signed at start (m) | Samples | Batch |
|---|---|---|---|---|
| DH-01 | 520 | 520 | 82 | B-01 |
| DH-02 | 480 | 480 | 80 | B-02 |
| DH-03 | 550 | 550 | 85 | B-03 |
| DH-04 | 500 | 500 | 83 | B-04 |
| DH-05 | 490 | 490 | 80 | B-05 |
| DH-06 | 510 | **330** | 40 | B-06 |
| **Total** | **3,050** | **2,870** | **450** | 6 batches |

Sample IDs run `RLM-000001` to `RLM-000450`, assigned in hole order. DH-06 samples all lie between 140 m and 300 m, inside the signed depth.

**Staged discrepancies at demo start:**

| # | Discrepancy | Starting state | How it is resolved |
|---|---|---|---|
| D1 | Metres | Company claims 3,050 m. Contractor has signed 2,870 m. Condition needs 3,000 m. The last six shift reports for DH-06 (6 × 30 m) are not signed. | **Live:** contractor signs the six pending shift reports in one transaction. Signed total becomes 3,050 m. |
| D2 | Missing assays | 450 samples dispatched and received. Certificates cover 410. Batch B-06 (40 samples) has no certificate. | **Live:** lab issues certificate `RL-2026-0006` v1 for B-06. |
| D3 | Corrected certificate | B-03 certificate v1 reported one failed reference standard (`qcPass = false`). The lab re-assayed and issued v2 with a reason. Two sample results changed (`RLM-000187`, `RLM-000188`). | **Seeded.** On stage we show the version history: v1 superseded, v2 valid, reason, signer, time. |

**Shift records:** about 100 in total. Generate them with a seeded random generator: each shift drills 24–36 m, the last shift of each hole takes the remainder. DH-06 is special: its shifts reach exactly 330 m, then six more of exactly 30 m each (the pending ones). Shift dates run from 1 June to 20 September 2026, two shifts per day per rig.

**Units:** store all depths as integer centimetres (`uint32`). 3,000 m is `300000`.

---

## 6. Architecture

```
Browser (Next.js client)
  ├─ reads:  viem publicClient → RPC → MilestoneLedger view functions
  └─ writes: POST /api/tx {role, action, args}
                 └─ server picks that role's key from env, signs, sends, waits for receipt
                 
Static files: /public/docs/*  (the documents behind the hashes)
Chain: Base Sepolia (default) or local Anvil. Selected by NEXT_PUBLIC_CHAIN.
```

- No database. All state shown on screen comes from contract view functions.
- The contract also keeps an on-chain **journal array** (one entry per recorded action). The timeline reads this array through a paginated view. This avoids `eth_getLogs`, which public RPC endpoints limit by block range. Events are still emitted for the explorer.
- One contract instance is one licence with one milestone. Say this on the closing slide. In a pilot there is one ledger per licence and a list of milestones.

### Repository layout

```
contracts/
  src/MilestoneLedger.sol
  src/MockMNT.sol
  test/MilestoneLedger.t.sol
  foundry.toml
web/
  app/
    layout.tsx               role bar, network badge, fonts
    page.tsx                 investor decision desk
    workspace/page.tsx       role inbox
    ledger/page.tsx          timeline + EPCIS view      (P1)
    verify/page.tsx          drop zone                  (P1)
    api/tx/route.ts          server signing
  components/
  lib/
    chain.ts                 chain config, clients, addresses
    abi.ts                   generated from forge output
    ledger.ts                typed read helpers
    actions.ts               whitelist: action name → contract call
    manifest.ts              loads data/manifest.json
    epcis.ts                 journal entry → EPCIS-style JSON   (P1)
    mn.ts                    all Mongolian UI strings
  public/docs/               generated documents (committed)
data/
  manifest.json              every document, its payload, and seed|live flag
scripts/
  generate-data.ts           builds data/ and public/docs/ (run once, commit the output)
  deploy.ts                  deploys both contracts, writes deployments/<chain>.json
  seed.ts                    replays manifest entries marked "seed"
  reset.ts                   deploy + seed in one command
deployments/
  local.json  baseSepolia.json     addresses + deploy block
.env.example
```

Use one package manager (`pnpm`) at the root. Scripts run with `tsx`.

---

## 7. Smart contracts

### 7.1 `MockMNT.sol`

A plain ERC-20 from OpenZeppelin. Name `Mock Tugrug`, symbol `mMNT`, 18 decimals. The deployer can mint. Nothing else.

### 7.2 `MilestoneLedger.sol`

Solidity `^0.8.24`. No upgradeability. No external dependencies except `IERC20`.

**Constructor arguments**

```solidity
struct Parties { address contractor; address geologist; address lab; address qp; address investor; address company; }
struct Terms   { string licenceNo; uint32 requiredCm; IERC20 token; uint256 amount; }
constructor(Parties memory p, Terms memory t)
```

`company` receives the tranche. In the demo it is the same address as `geologist`.

**State**

```solidity
enum Status { Open, UnderReview, ReadyToFund, Funded }

struct Hole  { string name; uint32 claimedCm; uint32 signedCm; bytes32 claimDocHash; }
struct Shift { uint16 holeId; uint32 date; uint8 shiftNo; uint32 fromCm; uint32 toCm; bytes32 docHash; uint64 recordedAt; }
struct Batch {
    string batchNo; uint16 holeId; uint32 fromCm; uint32 toCm;
    uint16 dispatched; uint16 received;
    bytes32 samplesRoot; bytes32 dispatchDocHash; bytes32 receiptDocHash;
    uint64 dispatchedAt; uint64 receivedAt; uint8 certVersions;
}
struct Certificate {
    string certNo; uint8 version; uint16 sampleCount;
    bytes32 resultsRoot; bytes32 docHash;
    uint8 qcStandards; uint8 qcBlanks; uint8 qcDuplicates; uint8 qcFailures; bool qcPass;
    string reason;            // required when version > 1
    uint64 issuedAt;
}
struct Entry { uint8 kind; address actor; uint64 time; uint32 refA; uint32 refB; bytes32 docHash; }

Hole[] holes;  Shift[] shifts;  Batch[] batches;
mapping(uint16 batchId => Certificate[]) certs;   // index = version - 1
Entry[] journal;

// running totals, updated on every write, so condition checks cost O(1)
uint32 totalSignedCm; uint32 totalClaimedCm;
uint32 samplesDispatched; uint32 samplesReceived; uint32 samplesCertified;
uint16 batchesPassing;        // batches whose current certificate has qcPass = true

Status status; uint64 revision;
bool escrowFunded;
uint64 submittedAt; uint64 acceptedAt; uint64 fundedAt;
bytes32 submissionDocHash; bytes32 acceptanceDocHash; uint64 acceptedRevision;
```

**Write functions**

| Function | Caller | Rules | Journal kind |
|---|---|---|---|
| `registerHoles(string[] names)` | geologist | Status is `Open`. | 1 `HoleRegistered` (one entry per hole) |
| `recordShifts(ShiftInput[] items)` | contractor | For each item: `fromCm == holes[holeId].signedCm` (shifts are contiguous, so metres cannot overlap or be counted twice) and `toCm > fromCm`. Adds to `signedCm` and `totalSignedCm`. | 2 `ShiftRecorded` (one per shift) |
| `claimDepth(uint16 holeId, uint32 claimedCm, bytes32 docHash)` | geologist | Updates `claimedCm` and `totalClaimedCm`. If `claimedCm != signedCm`, also emits `DepthMismatch(holeId, claimedCm, signedCm)`. | 3 `DepthClaimed` |
| `dispatchBatch(BatchInput b)` | geologist | `toCm <= holes[holeId].signedCm` (samples cannot come from core the contractor has not signed for). `dispatched > 0`. | 4 `BatchDispatched` |
| `receiveBatch(uint16 batchId, uint16 received, bytes32 docHash)` | lab | Not yet received. `received <= dispatched`. | 5 `BatchReceived` |
| `issueCertificate(uint16 batchId, CertInput c)` | lab | Batch is received. `sampleCount <= received`. Version is `certVersions + 1`. If version > 1, `reason` must be non-empty; subtract the old version's `sampleCount` and pass flag from the totals, then add the new ones, and emit `CertificateSuperseded(batchId, oldVersion, newVersion, reason)`. | 6 `CertificateIssued` |
| `fundEscrow()` | investor | Pulls `amount` of the token with `transferFrom`. Once only. | 7 `EscrowFunded` |
| `submitForReview(bytes32 docHash)` | geologist | Status `Open` → `UnderReview`. Emits `MilestoneSubmitted` with a snapshot: `totalSignedCm, totalClaimedCm, samplesDispatched, samplesReceived, samplesCertified, batches.length, batchesPassing`. | 8 `Submitted` |
| `acceptMilestone(uint64 atRevision, bytes32 docHash)` | qp | Status is `UnderReview`. `atRevision == revision`. `dataConditionsMet()` is true. Sets status `ReadyToFund`. Emits `MilestoneReady`. | 9 `Accepted` |
| `approveFunding()` | investor | Status is `ReadyToFund`. `escrowFunded` is true. Transfers `amount` to `company`. Sets status `Funded`. Emits `FundingApproved`. | 10 `Funded` |

**Shared rules**

- Every record-writing function (shifts, claim, dispatch, receive, certificate) calls an internal `_touch()`. It increments `revision`. If the status is `ReadyToFund`, it sets the status back to `UnderReview`, clears the acceptance, and emits `MilestoneReopened(revision)`. This is what makes the geologist's signature apply to an exact state.
- Every record-writing function reverts with `MilestoneClosed()` once the status is `Funded`.
- Use custom errors, not strings: `NotRole(uint8 expected)`, `NotContiguous(uint16 holeId, uint32 expectedFromCm)`, `SamplesBeyondSignedDepth()`, `ReasonRequired()`, `ConditionsNotMet()`, `StaleRevision(uint64 current)`, `WrongStatus(uint8 current)`, `MilestoneClosed()`.
- Emit a typed event for every write. Index the actor.

**Condition logic**

```solidity
struct Conditions {
    bool metres;      // totalSignedCm >= requiredCm
    bool received;    // samplesDispatched > 0 && samplesReceived == samplesDispatched
    bool assayed;     // samplesCertified == samplesDispatched
    bool qc;          // batches.length > 0 && batchesPassing == batches.length
    bool accepted;    // status is ReadyToFund or Funded
}
function conditions() external view returns (Conditions memory);
function dataConditionsMet() public view returns (bool);   // first four
```

**Read functions**

```solidity
function summary() external view returns (Summary memory);   // terms, parties, totals, status, revision, timestamps, escrow
function getHoles() external view returns (Hole[] memory);
function getShifts(uint256 from, uint256 count) external view returns (Shift[] memory);
function getBatches() external view returns (Batch[] memory);
function getCertificates(uint16 batchId) external view returns (Certificate[] memory);
function getJournal(uint256 from, uint256 count) external view returns (Entry[] memory);
function journalLength() external view returns (uint256);
```

`summary()` is the one call the UI polls. Put everything the decision desk header needs in it.

### 7.3 Foundry tests (write these before the UI)

1. Each write function reverts for every wrong role.
2. `recordShifts` reverts on a gap or an overlap; accepts a contiguous run; totals are right.
3. `claimDepth` emits `DepthMismatch` only when the numbers differ.
4. `dispatchBatch` reverts beyond signed depth.
5. `receiveBatch` reverts when `received > dispatched` and on a second receipt.
6. `issueCertificate`: v1 without a reason passes; v2 without a reason reverts; after v2 the totals reflect only v2; v1 is still readable.
7. `acceptMilestone` reverts while any data condition is false, and reverts on a stale revision.
8. A new certificate version after acceptance returns the status to `UnderReview` and emits `MilestoneReopened`.
9. `approveFunding` reverts before `ReadyToFund`, reverts for a non-investor, and moves exactly `amount` from the ledger to the company.
10. After `Funded`, every record-writing function reverts.
11. **Full scenario test:** replay the demo dataset totals (start state, then the two live fixes, acceptance, funding) and assert the condition struct after each step. This test is the contract's definition of done.

---

## 8. Data, documents and the manifest

`scripts/generate-data.ts` runs once. Commit its output, so file hashes never change.

**It writes these documents to `web/public/docs/`:**

| Document | Format | Count | Hash used on-chain |
|---|---|---|---|
| Shift report | CSV (one row: hole, date, shift, from, to, rig, driller) | ~100 | `keccak256(file bytes)` → `Shift.docHash` |
| Company drilling summary per hole | CSV | 6 | `Hole.claimDocHash` |
| Sample dispatch list per batch | CSV (sample ID, hole, from, to) | 6 | `dispatchDocHash`; Merkle root of sample IDs → `samplesRoot` |
| Lab receipt per batch | CSV | 6 | `receiptDocHash` |
| Assay certificate | PDF, one page, English, plus a results CSV | 7 (six batches, B-03 twice) | `keccak256(PDF bytes)` → `docHash`; Merkle root of result rows → `resultsRoot` |
| Milestone submission letter | PDF or TXT | 1 | `submissionDocHash` |
| Acceptance act | PDF, English | 1 | `acceptanceDocHash` |
| Tampered copy of the B-03 v2 certificate | PDF with one value changed, saved in `demo/tampered/` (not in `public/`) | 1 | none; used for the Verify demo |

- Generate PDFs with `pdf-lib` and the built-in Helvetica font. This is why lab documents are in English: the built-in fonts have no Cyrillic. If PDF generation takes more than 45 minutes, ship certificates as CSV and move on.
- Build Merkle roots with `@openzeppelin/merkle-tree` (`StandardMerkleTree`). Save each tree's dump to `data/trees/` so the sample lookup can produce proofs.
- Lab and company names are generic and fictional. Do not use the name of a real lab, company or licence.

**`data/manifest.json`** is the single source for both the seed script and the role inboxes:

```json
{
  "id": "shift-DH-06-0012",
  "role": "contractor",
  "action": "recordShifts",
  "phase": "seed",                      // "seed" or "live"
  "group": "dh06-final-shifts",         // live items with one group are signed in one transaction
  "title": "DH-06 · ээлжийн тайлан · 2026-09-18 өдөр",
  "file": "/docs/shifts/DH-06-0012.csv",
  "docHash": "0x…",
  "args": { "holeId": 5, "date": 20260918, "shiftNo": 1, "fromCm": 33000, "toCm": 36000 }
}
```

**Seed order** (`scripts/seed.ts`; the contract rules force this order):

1. Mint mMNT to the investor. On testnet, send a little gas ETH from the deployer to each role address.
2. `registerHoles` (6).
3. `recordShifts` for every seed shift, 20 per transaction.
4. `dispatchBatch` × 6, then `receiveBatch` × 6.
5. `issueCertificate` v1 for B-01 … B-05. B-03 v1 has `qcFailures = 1, qcPass = false`.
6. `issueCertificate` v2 for B-03 with `qcPass = true` and reason `"CRM standard out of tolerance in v1; batch re-assayed; results for RLM-000187 and RLM-000188 changed"`.
7. `claimDepth` × 6. DH-06 emits `DepthMismatch` (510 m claimed, 330 m signed).
8. Investor: `approve` on the token, then `fundEscrow`.
9. `submitForReview`.

**Left for the stage (`phase: "live"`):** six DH-06 shift reports (one group), the B-06 certificate, the acceptance act.

**State after seeding. The seed script must assert this and fail loudly otherwise:**

| Condition | Value | State |
|---|---|---|
| Metres | 2,870 / 3,000 m | ✗ |
| Samples received | 450 / 450 | ✓ |
| Samples assayed | 410 / 450 | ✗ |
| Valid, QC-passed certificates | 5 / 6 batches | ✗ |
| Acceptance act | not signed | ✗ |
| Status | `UnderReview`, escrow funded | |

---

## 9. Server signing route

`POST /api/tx` with body `{ role, action, args }`.

- `lib/actions.ts` holds a whitelist. Each entry names the role allowed to call it, the contract function, and a function that builds the arguments. The route rejects anything else. For inbox items, the client sends only the manifest `id` or `group`; the server looks up the arguments in the manifest. The client never sends raw contract arguments for seeded documents.
- The server builds a viem `walletClient` from that role's key, sends the transaction, waits for the receipt, and returns `{ hash, status, blockNumber }`. On a revert, decode the custom error and return its name, so the UI can show a clear Mongolian message.
- Set `export const maxDuration = 30` on the route. Base Sepolia confirms in a few seconds.
- Each role has its own key, so there are no nonce conflicts between roles. Disable the button while a transaction is pending, so one role never sends two at once.

**Environment variables** (`.env.example`):

```
NEXT_PUBLIC_CHAIN=baseSepolia          # or: local
RPC_URL_BASE_SEPOLIA=
RPC_URL_LOCAL=http://127.0.0.1:8545
DEPLOYER_KEY=
CONTRACTOR_KEY=
GEOLOGIST_KEY=
LAB_KEY=
QP_KEY=
INVESTOR_KEY=
```

Generate the six keys with `cast wallet new`. Keep them in `.env.local` and in the Vercel project settings. Never commit them. Use them for nothing but this demo.

---

## 10. Frontend

### 10.1 Visual direction

Follow the proposal PDF: deep navy for structure, teal for "verified", amber for "discrepancy", red only for a failed check. Light background. Font: Fira Sans through `next/font/google` with the `cyrillic` subset. The screen is shown on a TV stream, so use large type (base 17–18 px), strong contrast, and few elements per screen. No dark mode. Desktop width only.

Role colours (used in the role bar, on timeline entries, and beside every signature):

| Role | Mongolian label | Colour |
|---|---|---|
| contractor | Өрөмдлөгийн гүйцэтгэгч | orange |
| geologist | Хайгуулын компанийн геологич | blue |
| lab | Итгэмжлэгдсэн лаборатори | purple |
| qp | Бие даасан геологич | green |
| investor | Хөрөнгө оруулагч | navy |

### 10.2 Role bar (every page)

- Five role chips. The active one fills the bar with its colour and shows `Одоо: <role> · 0x12ab…89ef`.
- Right side: network badge (`Base Sepolia` or `Local`), a link to the contract on the explorer, and the `ЖИШЭЭ ӨГӨГДӨЛ` badge.
- The role is client state, saved in `localStorage`. Switching roles navigates: investor goes to `/`, every other role goes to `/workspace`.
- Every role can open `/` read-only. That is the point of a shared ledger. Only the investor sees an enabled approve button.

### 10.3 `/` Investor decision desk (the most important screen)

Top to bottom:

1. **Header.** `Тусгай зөвшөөрөл XV-999001` · `Үе шат 1 → 2-р хэсгийн санхүүжилт` · `₮1,500,000,000 (mMNT, эскроу)` · status pill.

   | Contract status | Pill text | Colour |
   |---|---|---|
   | `UnderReview`, data conditions not met | Шалгаж байна · зөрүүтэй | amber |
   | `UnderReview`, data conditions met | Акт хүлээж байна | blue |
   | `ReadyToFund` | Санхүүжилт олгоход бэлэн | teal |
   | `Funded` | Санхүүжилт олгосон | navy |

2. **Condition checklist.** Five rows. Each row: a state icon, the condition, measured value against the required value, who signs it (role colour dot), and an arrow to expand the evidence.

   | Row | Label | Value format | Evidence when expanded |
   |---|---|---|---|
   | 1 | Өрөмдлөг ≥ 3,000 м (гүйцэтгэгчийн гарын үсгээр) | `2,870 / 3,000 м` | Table per hole: claimed, signed, difference. A row with a difference is amber. Shift count and link to shift documents. |
   | 2 | Дээжийг лаборатори хүлээн авсан | `450 / 450` | Table per batch: dispatched, received, signer, time. |
   | 3 | Дээж шинжлэгдсэн | `410 / 450` | Table per batch: samples, certificate number or `Гэрчилгээ ирээгүй`. |
   | 4 | Гэрчилгээ хүчинтэй, QA/QC тэнцсэн | `5 / 6 багц` | Per batch: valid version, QC counts, pass flag. A `Хувилбарууд` button opens the version history. |
   | 5 | Бие даасан геологичийн хүлээн авах акт | `Гарын үсэг зураагүй` or signer + time | The act document and the revision number that was signed. |

3. **Discrepancy panel** (`Илэрсэн зөрүү`). Built in the client from `getHoles`, `getBatches` and certificates:
   - Hole with `claimedCm != signedCm` → `DH-06: компани 510 м гэж тайлагнасан, гүйцэтгэгч 330 м-д гарын үсэг зурсан (−180 м)`.
   - Batch received but without a certificate → `B-06: 40 дээжийн шинжилгээний гэрчилгээ ирээгүй`.
   - Batch with more than one certificate version → informational, teal: `B-03: гэрчилгээ засагдсан · хүчинтэй хувилбар v2`.
   - Each item names the responsible party and links to the evidence row.
   - When nothing is open: `Нээлттэй зөрүү алга`.

4. **Certificate version history** (drawer or modal). One card per version, newest first. v2: `ХҮЧИНТЭЙ` in teal, reason, signer, block time, transaction link, document link, Verify button. v1: struck through, `ОРЛОГДСОН`, still openable. This screen answers the proposal's question "which version is valid?".

5. **Decision block.** The button `Санхүүжилт олгохыг зөвшөөрөх`.
   - Disabled unless the role is investor and the status is `ReadyToFund`. Under a disabled button, list the reasons: `3 нөхцөл биелээгүй: өрөмдлөг, шинжилгээ, акт`.
   - On click: a confirm step that shows the amount and recipient, then the transaction. After success: status `Санхүүжилт олгосон`, the transaction link, and the before/after mMNT balances of the escrow and the company.

6. **Impact strip** (P1), see 10.6.

Poll `summary()` every 2 seconds with SWR. Refetch everything at once when any transaction from this browser confirms. When a row changes state, animate it once (short colour transition, 300 ms) so the audience sees the change.

### 10.4 `/workspace` Role inbox

- Title: `<role label>-ийн ажлын талбар`.
- **`Гарын үсэг хүлээж буй баримт`**: the manifest items with `phase: "live"` for this role that are not yet on-chain. Decide "not yet on-chain" from contract state: a shift is recorded if the hole's `signedCm >= toCm`; a certificate exists if `certVersions >= version`; the act exists if the status is `ReadyToFund` or `Funded`.
- Each item is a card: document title, a link to open the file, the fields that will be written (hole, interval, metres, sample count, QC counts and so on), the document hash, and the button **`Гарын үсэг зурж бүртгэх`**. Grouped items show as one card with a list and one button (`6 тайланд гарын үсэг зурах`).
- After the transaction confirms, the card moves to **`Миний бүртгэсэн`** with the transaction link and block time.
- The independent geologist's card shows the five-row checklist read-only above the button. While data conditions are unmet, the button is disabled with the reason `Өгөгдлийн нөхцөл бүрэн биелээгүй тул акт баталгаажуулах боломжгүй`. The contract enforces the same rule; the UI only explains it.
- The geologist (company) and investor have empty inboxes in the demo. Show their past records only.
- Show contract reverts as readable messages. Map every custom error name to a Mongolian sentence in `lib/mn.ts`.

### 10.5 `/verify` and the Verify button (P1)

- Verify button beside any document link: fetch the file, compute `keccak256` of its bytes in the browser with viem, compare with the on-chain hash. Show `✓ Блокчэйн дээрх хэштэй таарч байна` or `✗ Таарахгүй байна: баримт өөрчлөгдсөн`.
- `/verify`: a drop zone. Drop any file; the page hashes it and searches all on-chain document hashes. A match shows the record, signer and time. No match shows the red message. On stage, drop the tampered certificate copy here.

### 10.6 Impact counters (P1)

Shown on the decision desk. All "Relemma" values come from the chain.

| Counter | Source | Baseline shown next to it |
|---|---|---|
| Үе шат дууссанаас шийдвэр хүртэл | `fundedAt − submittedAt` (or "now − submittedAt" while open) | `Гар аргаар: 3–6 долоо хоног (тооцоолол)` |
| Төлбөрөөс өмнө илэрсэн зөрүү | `DepthMismatch` holes + batches without a passing certificate at submission + superseded certificates. In the demo: 3. | `Гар аргаар: төлбөрийн дараа илрэх эрсдэлтэй` |
| Тулгасан баримт | Journal entries that carry a document hash (about 125) | `Гар аргаар: имэйл, хавсралтаар` |

> The baseline figures are the team's estimates. They are labelled `тооцоолол` on screen. Before the pitch, Berkh should either find one source (an adviser, a geologist, a mentor at Dev Day) or say plainly that they are estimates to be measured in the pilot. Do not present them as measured.

To avoid `eth_getLogs`, derive the discrepancy count from state: holes where the claim journal entry was written while `signedCm < claimedCm` (store that flag in the claim's journal entry `refB`), batches where `certVersions > 1`, and `batches.length − batchesPassing` from the submission snapshot (store the snapshot values in contract state at `submitForReview`).

### 10.7 `/ledger` Timeline and EPCIS view (P1)

- Reverse-chronological list from `getJournal`. Each entry: role colour, action in Mongolian, subject (hole, batch, certificate), time, document link.
- A toggle `EPCIS` on each entry shows a JSON object built in `lib/epcis.ts` with the five dimensions the proposal names:

  | EPCIS dimension | Filled from |
  |---|---|
  | what | subject ID, for example `licence:XV-999001/hole:DH-06/batch:B-06` |
  | where | licence number and hole |
  | when | block timestamp (`eventTime`) |
  | why | `bizStep` by entry kind: `drilling`, `sampling`, `shipping`, `receiving`, `inspecting`, `accepting`, `funding` |
  | who | signer address and role |

  This is EPCIS-style structure, not a certified EPCIS implementation. Say "EPCIS-ийн зарчмаар".

### 10.8 Sample lookup (P1)

A search box on the decision desk. Enter `RLM-000187`. Show: hole and interval, batch, dispatch and receipt records, the valid certificate version, the result values from the valid results CSV, and a Merkle proof check of that row against the on-chain `resultsRoot` (verified in the browser with the saved tree). For `RLM-000187` also show that v1 held a different value.

---

## 11. Acceptance walkthrough (the definition of done)

The build is done when this runs without a reload, on testnet and on local Anvil. It is also the live part of the pitch.

| Step | Role | Action | Expected result on screen |
|---|---|---|---|
| 0 | n/a | `pnpm demo:reset` finishes. | Seed assertions pass. |
| 1 | investor | Open `/`. | Status `Шалгаж байна · зөрүүтэй`. Rows 1, 3, 4, 5 not met; row 2 met. Two open discrepancies and one correction notice. Approve disabled, with reasons. |
| 2 | investor | Expand row 4, open B-03 versions. | v2 valid with reason; v1 superseded and still openable. |
| 3 | contractor | `/workspace`: sign the six DH-06 shift reports. | One transaction. Card moves to recorded. |
| 4 | lab | `/workspace`: issue the B-06 certificate. | One transaction. |
| 5 | investor | Back to `/`. | Rows 1–4 met: `3,050 / 3,000 м`, `450 / 450`, `6 / 6`. No open discrepancies. Status `Акт хүлээж байна`. Approve still disabled: `Акт баталгаажаагүй`. |
| 6 | qp | `/workspace`: sign the acceptance act. | One transaction. Status `Санхүүжилт олгоход бэлэн`. |
| 7 | investor | Click approve, confirm. | One transaction. Status `Санхүүжилт олгосон`. 1,500,000,000 mMNT moved from escrow to the company. Explorer link opens the transaction. |
| 8 (P1) | anyone | Drop the tampered certificate on `/verify`. | Red: no match. Drop the real one: match, with signer and time. |

Negative check before step 3: as the independent geologist, the sign button is disabled. Calling `acceptMilestone` directly (for example with `cast send`) reverts with `ConditionsNotMet`.

---

## 12. Build order and time budget

About 13 hours of work. The clock times assume a start on Thu afternoon; shift them as needed, but keep the two cut-off points.

| # | Phase | Hours | Output |
|---|---|---|---|
| 0 | Scaffold: repo layout, Foundry project, Next.js app, Tailwind, env file, six keys. **Check now** that the testnet RPC answers and the deployer has testnet ETH. | 0.5 | `forge build` and `pnpm dev` both run. |
| 1 | Contracts and tests (section 7). | 2.5 | All eleven tests pass. |
| 2 | Data generator, documents, manifest (section 8). | 2.0 | Files committed. Manifest complete. |
| 3 | `deploy.ts`, `seed.ts`, `reset.ts` on local Anvil; seed assertions. | 1.0 | `pnpm demo:reset` gives the section 8 start state. |
| 4 | `lib/chain.ts`, `lib/ledger.ts`, `/api/tx`, role bar. | 1.5 | A test button signs a transaction as any role. |
| 5 | Investor decision desk, including version history and approve. | 2.5 | Steps 1, 2, 5, 7 of the walkthrough. |
| 6 | Role workspace. | 1.5 | Steps 3, 4, 6. **P0 complete.** |
| 7 | Testnet deploy, Vercel deploy, full walkthrough on both chains. | 1.0 | Public URL and explorer links work. |
| 8 | P1 in this order: Verify, impact counters, timeline with EPCIS, sample lookup, explorer verification. | 2.0+ | As time allows. |

**Cut-off points**

- **Thu 24:00:** if P0 (through phase 6) is not complete, drop all of P1 except Verify.
- **Fri 10:00: code freeze.** After this, only fixes for failures found in rehearsal. Run `pnpm demo:reset` on both chains and do two full timed rehearsals.
- **Fri 12:15:** final `demo:reset` on testnet. Start Anvil and seed the local copy on the presenting laptop. Open both in separate browser profiles. Do not touch either until the pitch.

**Commands to provide**

```
pnpm contracts:test        # forge test -vvv
pnpm chain:local           # anvil
pnpm demo:reset            # deploy + seed on the chain named by NEXT_PUBLIC_CHAIN
pnpm dev                   # Next.js against that chain
pnpm abi                   # copy the ABI from forge output to web/lib/abi.ts
```

---

## 13. Risks and fallbacks

| Risk | Mitigation |
|---|---|
| Venue network or testnet RPC fails during the pitch. | Local Anvil copy is already seeded and open in a second browser profile. Switching takes one click on a browser window. Say that this is the local copy of the same contracts. |
| No testnet ETH (faucets are often dry or gated). | Check in phase 0, not at the end. Ask Dev Day mentors for testnet funds. The chain is one config entry: any EVM testnet where the team has funds works. |
| Public RPC rate limits. | Use a keyed RPC endpoint (free tier from any provider) in `RPC_URL_BASE_SEPOLIA`. Polling is one `summary()` call per 2 seconds plus refetches after writes. |
| Someone finds the public URL and fires transactions. | The action whitelist limits damage to the scripted steps. If there is time, add a PIN (P2). Otherwise share the URL only at the pitch, and reset at 12:15. |
| The demo state is used up by a rehearsal. | `pnpm demo:reset` deploys a fresh instance and reseeds in about 2 minutes. `deployments/<chain>.json` is read at runtime on the server, or the address is set by env var, so no code change is needed. On Vercel, redeploy after a reset. |
| PDF generation eats time. | Fall back to CSV certificates after 45 minutes. |
| A transaction stays pending on stage. | The button shows a spinner and the transaction hash at once. The presenter keeps talking over the explorer link. After 20 seconds, switch to the local copy. |
| Builder runs out of time on the UI. | The decision desk is the product. A plain workspace page with three buttons is enough for P0. |

---

## 14. Slide outline (7 slides, about 4 minutes; the demo takes about 5; 1 minute spare)

| # | Slide | Content | Criterion |
|---|---|---|---|
| 1 | Title | Relemma. One line: "Хайгуулын ажлын үе шатыг баталгаажуулж, санхүүжилтийн шийдвэр гаргах хамтын бүртгэл". Track 01. | n/a |
| 2 | User and problem | The investor who funds exploration in tranches. The example from the proposal: 3,050 m reported against 2,870 m in shift reports; 450 samples sent, 410 results; a corrected certificate with no clear valid version. Weeks of email while the rig stands idle. | 1 |
| 3 | Today and with Relemma | The two-panel figure from the proposal (Зураг 1). | 1, 2 |
| 4 | The asset and the ledger | Licence → hole → sample interval → certificate. The table of who enters and signs what. Why a shared ledger: no party trusts another's spreadsheet, and no single party should hold and edit the record. Hashes on-chain, files off-chain. | 2 |
| 5 | **Live demo** | The section 11 walkthrough. Keep this slide as a title only and switch to the app. | 3 |
| 6 | What is real, what is simulated, what a pilot needs | **Real:** contracts on a public testnet, signatures by five separate keys, condition checks, certificate versioning, escrow release. **Simulated:** all data (fictional licence), lab system connection (documents are generated files), bank transfer (mock token), one keyholder on stage instead of five organisations. **Pilot needs:** one exploration company, its drilling contractor, one accredited lab, one investor or independent geologist; a permissioned EVM network (for example Hyperledger Besu) run by the participants; key custody for each organisation. | 3 |
| 7 | Impact and next step | The three counters against the baseline, labelled as estimates. Extension with the same ledger model: shipments (track 02: sample and certificate linked to a shipment number) and rig shift records (track 03: no double booking). The ask: pilot partners. | 4 |

Rules for the deck: Mongolian text, large type, one idea per slide. Put the explorer URL and the app URL as a QR code on slide 6 or 7.

---

## 15. Judge questions to prepare

| Likely question | Short answer |
|---|---|
| Why a blockchain and not a shared database? | Five organisations write to this record and none of them should be able to edit or delete another's entries, or their own, after the fact. With a database, whoever hosts it has that power. Here, each entry is signed by the party that did the work, corrections add a new version and keep the old one, and every party can check the same state. |
| How do you know the on-chain data is true? A contractor can sign a false number. | The ledger does not make a statement true. It makes it attributable and permanent, and it cross-checks independent parties: the contractor's metres against the company's claim, the geologist's dispatch against the lab's receipt, samples against signed depth, and an independent geologist's sign-off on an exact revision. A false entry now needs several organisations to collude, and it stays on record under their signatures. |
| Who runs the network? Who pays for transactions? | In the pilot, a permissioned EVM network (for example Hyperledger Besu) with one validator per participating organisation and no public gas cost. The prototype uses a public testnet only so the judges can inspect it. |
| Is this an RWA? Where is the token? | The real asset is the exploration licence and the work done on it: holes, core samples, assay results. We register that asset's verified state on-chain. We do not sell fractions of it. The tranche in escrow is the financial side that this verified state unlocks. A verified work history is also what any later tokenisation of the licence would need first. |
| Do these signatures have legal weight? | In the prototype they are blockchain key signatures. In a pilot, each key is bound to an organisation in the investment agreement, which names the ledger as the agreed record for milestone evidence. Binding to Mongolian digital signature certificates is a next step to examine with a lawyer. |
| How are keys managed? Will a lab technician handle a private key? | No. Each organisation would use a custody or MPC wallet behind a normal login, with its own approval rules. (Ask the Global MPC mentors today how their product would fit; one of the judges is from Global MPC.) |
| Is assay data confidential? Results can move a share price. | Only hashes, counts and identifiers go on-chain. Files and results stay off-chain with access control. A permissioned network also limits who can read even the hashes. |
| What if the lab fixes a mistake after funding? | A new version is always possible and the old one stays visible. Before funding, a new version reopens the milestone and the independent geologist must sign again. After funding, the correction belongs to the next milestone's record. |
| Does it work with what labs and contractors use now? | In the pilot, parties upload the files they already produce (shift report, dispatch list, certificate PDF). The system hashes and records them. Direct integration with lab systems comes later. |
| What exactly did you build in two days? | Slide 6. Say it plainly. |
| How do you earn money? | A fee per milestone verified, paid by the investor, who carries the risk today. This is an assumption to test in the pilot. |
| Why is the metric believable? | The demo measures the system's side on-chain. The manual baseline is an estimate. The pilot measures both on one real milestone. |

---

## 16. Open items for Berkh (not blocking the build)

1. Confirm the final's date, slot order and screen connection with the organisers.
2. Ask Dev Day mentors whether a specific chain or SDK is expected or earns credit. If so, change one entry in `lib/chain.ts`.
3. Get testnet ETH to the deployer address today.
4. Find one source for the manual baseline (weeks, number of emails), or commit to calling it an estimate.
5. Decide who presents and who operates the laptop.
