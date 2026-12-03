# Workflow decisions (2026-12-03)

- Steps 1–3 covered by `.plans/relemma-build-plan-spec.md` (copied to `02-spec-and-plan.md`). User said: skip to step 4.
- Layout: keep plan top level (`contracts/`, `web/`, `scripts/`, `data/`, `deployments/`), but `web/` follows
  `~/.claude/templates/fullstack/STRUCTURE.md`: `web/src/app`, `web/src/app/api/tx/route.ts`,
  `web/src/server/services`, `web/src/server/validators`, `web/src/components/{ui,layout,features}`,
  `web/src/hooks`, `web/src/lib`, `web/src/types`, `web/src/config`. No DB (`server/db` unused; chain is the store).
- Every code file < 100 non-blank lines, Solidity included (split contracts into base/abstract files + libraries).
- Toolchain: pnpm 12 (global npm), Foundry 1.10.1 at `~/.foundry/bin` (add to PATH).
