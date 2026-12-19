# ProjectTrail documentation index

Code is the source of truth for behavior. Dated requirements, plans, tests, completion notes and reports are historical records.

[From PeekPal to ProjectTrail](../docs/idea-evolution.md) traces how a live view of AI work led to tracking intentions across projects.

[Product assessment](../docs/product-assessment.md) compares alternatives and proposes a two-week test of the standalone app.

| Area | Topics and governed paths | Living document | Status |
| --- | --- | --- | --- |
| Product | Independent goals, evidence and acceptance across projects · `src/core/trail.ts`, `src/history.ts` | [Product decisions](../docs/product.md#how-to-read-an-ending) | current |
| Studio | Board, dates, filters and direct links · `src/workspace.ts`, `src/*board.ts`, `src/core/routes.ts` | [Read the board](../docs/reference.md#read-the-board) | current |
| LKB Memory | Chronological reconstruction and evaluation of Method D · `skills/project-trail/references/lkb-memory.md` | [Memory extraction and research](../docs/memory-extraction.md) · [Working prompts](../skills/project-trail/references/lkb-memory.md) | current |
| Editorial method | Questions for titles, current position and evolution of intent · `skills/project-trail/references/` | [Writing an intention](../docs/intention-writing.md) | current |
| CLI and Codex | Project scope, groups, edits and cited proposals · `src/cli/`, `scripts/build-skill.ts`, `skills/project-trail/` | [ProjectTrail skill](../skills/project-trail/SKILL.md) · [Intention review](../skills/project-trail/references/intention-review.md) · [Narrative examples](../skills/project-trail/references/narrative-examples.md) | current |
| History | Discovery, folder links, imports, citations and missing dates · `src/server/`, `src/core/evidence.ts`, `src/core/deduplicate.ts`, `scripts/history.ts` | [Import history](../docs/reference.md#import-history) | current |
| Library | Workspace, server identity, concurrent writes and recovery · `src/core/store.ts`, `src/server/runtime.ts` | [Storage and recovery](../docs/reference.md#storage-and-recovery) | current |
| Development | Local server, tests and static build · `package.json`, `vite.config.ts`, `tests/` | [Development](../docs/reference.md#development) | current |
| Historical tools | Snapshot inputs, one-time imports, drafts and evaluation · `src/core/import-analysis.ts`, `scripts/snapshot.ts`, `scripts/benchmark*.ts`, `scripts/score.ts` | [Historical imports and benchmarks](../docs/reference.md#historical-imports-and-benchmarks) | current |
