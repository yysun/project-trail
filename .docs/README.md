# ProjectTrail documentation index

Code is the source of truth for behavior. Dated requirements, plans, tests, completion notes and reports are historical records.

[From PeekPal to ProjectTrail](../docs/idea-evolution.md) traces how a live view of AI work led to tracking intentions across projects.

[Product assessment](../docs/product-assessment.md) compares alternatives and proposes a two-week test of the standalone app.

| Area | Topics and governed paths | Living document | Status |
| --- | --- | --- | --- |
| Product | Independent goals, evidence and acceptance across projects · `src/core/trail.ts`, `src/history.ts` | [Product decisions](../docs/product.md#how-to-read-an-ending) | current |
| Studio | Board, dates, filters and direct links · `src/workspace.ts`, `src/*board.ts`, `src/core/routes.ts` | [Read the board](../docs/reference.md#read-the-board) | current |
| Memory research | Historical comparisons and prompts · `docs/memory-*.md` | [Memory extraction study](../docs/memory-extraction.md) · [Study prompts](../docs/memory-study-prompts.md) | superseded → [Intention analysis](../skills/project-trail/SKILL.md) |
| Intention analysis | Intention discovery, evolution and review · `skills/project-trail/references/` | [Incremental refresh](../skills/project-trail/references/incremental.md) · [Evidence](../skills/project-trail/references/evidence.md) · [Review](../skills/project-trail/references/intention-review.md) · [Writing](../docs/intention-writing.md) · [Examples](../docs/narrative-examples.md) | current |
| CLI and Codex | Scope, saved decisions and proposals · `src/cli/`, `scripts/build-skill.ts`, `skills/project-trail/` | [ProjectTrail skill](../skills/project-trail/SKILL.md) · [Save and verify](../skills/project-trail/references/save.md) · [CLI](../docs/reference.md#optional-terminal-commands) | current |
| History | Discovery, folder links, imports, citations and missing dates · `src/server/`, `src/core/evidence.ts`, `src/core/deduplicate.ts`, `scripts/history.ts` | [Import history](../docs/reference.md#import-history) | current |
| Library | Workspace, server identity, concurrent writes and recovery · `src/core/store.ts`, `src/server/runtime.ts` | [Storage and recovery](../docs/reference.md#storage-and-recovery) | current |
| Development | Local server, tests and static build · `package.json`, `vite.config.ts`, `tests/` | [Development](../docs/reference.md#development) | current |
| Historical tools | Snapshot inputs, one-time imports, drafts and evaluation · `src/core/import-analysis.ts`, `scripts/snapshot.ts`, `scripts/benchmark*.ts`, `scripts/score.ts` | [Historical imports and benchmarks](../docs/reference.md#historical-imports-and-benchmarks) | current |
