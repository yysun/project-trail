# Simplify the ProjectTrail skill

Base `1adf2d51d71fdf24f1ce5e82cc770585a5ed0de3`. Apply [OpenAI's skill guide](https://learn.chatgpt.com/docs/build-skills) and the installed skill-creator guidance. Keep a single portable skill. Moving a guard into a rarely read reference can silently change behavior. Keep authorization and privacy at entry and make the route to each required check explicit. Reversible Markdown changes only.

## First pass — superseded by the analysis-only scope below

### 1. Make the common path short

- [x] Keep scope, privacy, lookup and task selection in SKILL.md. Separate specialist operations, evidence collection and saves. Consolidate the author and reviewer checks in intention-review.md. Keep existing examples and Memory guidance.
- [x] Repair affected links in docs/reference.md and check the installed skill, references, size and base diff.

### 2. Check behavior

- [x] Run npm run check and compare the packaged executable to base.
- [x] Exercise .docs/tests/test-simplify-project-trail-skill.md on synthetic inputs. Use independent forward tests for routing and analysis. No production writes.

AR risk: non-low — scope, evidence and authorization span several tasks.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

Include a conflicting single-field refresh in scenario 2 to check preservation of unrequested fields.

Milestone `61a28b6` passed quick_validate.py, scoped Markdown link and diff checks and JSON parsing. Full suite and forward tests pending.

CR risk: non-low — evidence and write boundaries.
CR review round: 1; reviewer: reused
CR passed: no major findings

First pass passed npm run check (95 tests, unchanged CLI), six routing questions, the Field packet and fresh independent review including a withheld title-only conflict. The isolated CLI round trip passed after fixing the harness to quote multiword titles. The user's clarification changes the expected routing. For example, asking about a failed refresh needs the relevant intention and checks, without Method A/D selection. Keep public tools available, remove unrelated instructions from the skill and rerun validation.

## Phased Tasks

### 1. Keep only the analysis path

- [x] Remove the library operations guide and experimental route. Move research prompts and prose examples outside the package, update incoming links and identify superseded guidance. Keep access to the CLI via help. Keep scope, evidence, author/reviewer checks and authorized save instructions.
- [x] Validate the installed skill and links, measure all Markdown and compare with base.

### 2. Verify the narrowed skill

- [x] Rerun npm run check and verify the CLI matches the story base.
- [x] Check revised routing, the Field packet draft and isolated save scenarios. Independent review continues in phase 3.

### 3. Protect the editorial result

The user made accuracy, readability and completeness explicit priorities. For example, a technically correct sentence about a CSV implementation can hide a reversal and make the outcome misleading. This supersedes treating three text fields as the entire review unit.

- [x] Define quality first in SKILL.md. Review Title, Outcome, Where it stands and How it evolved together, plus inventory omissions and natural prose. Preserve all unaffected fields on partial edits. Change no schema or CLI.
- [x] Rerun installed validation, npm run check and the full revised scenario set, including the seeded editorial failures and independent correction check.

AR risk: non-low — the clarification removes prior routes while preserving the CLI.
AR review round: 2; reviewer: reused
AR passed: no blocking architecture flaws

Milestone `1e01946` passed installed skill validation, skill link checks and diff checks. The wider documentation check caught a relative path in the supersession note. Corrected it and rechecked. Entry 328 words, installed Markdown 2,684.

CR risk: non-low — the narrowed skill retains access to private evidence and authorized saves.
CR review round: 2; reviewer: reused
CR passed: no major findings

Node 22.23.4 passed typecheck, packaging, all 95 tests and the production build. The CLI matched the story base byte for byte. All 27 links to skill files and anchors and the changed documents’ local paths resolved. Two historical completion notes received link repairs for the moved documents. Their findings are unchanged.

The temporary CLI check loaded the JSON from save.md, substituted fixture IDs and revisions, and refreshed both records by ID. It rejected a stale write after a pause. Readback confirmed the pause, title override, history, note, dates, outcome, owner citations, no team citations and two distinct records.

AR risk: non-low — all reviewed goals use the clarified criteria.
AR review round: 3; reviewer: reused
AR passed: no blocking architecture flaws

The CSV record shows implementation and reversal only. Neither continuing availability nor abandonment is established. Check prose on its own before comparing it to the suggested outcome.

Milestone `258fb5f` passed installed validation, local links and diff checks. The independent review of the prior Field preview passed and withheld the contradictory title-only case.

CR risk: non-low — applies to every analysis and partial refresh.
CR review round: 3; reviewer: reused
CR passed: no major findings

Final TT passed typecheck, packaging, all 95 tests and production build on Node 22.23.4. CLI unchanged. Installed validator, 27 skill links, local document paths and isolated save checks passed again. Final wc -w counts are 449 at entry and 2,915 total.

A fresh reader routed four analysis requests and excluded all three unrelated requests from the instructions. This checks interpretation of the installed Markdown, not automatic model selection. The Field preview used a synthetic packet, no live data. The independent defect review recovered the omitted timestamp goal and caught the unsupported CSV title, outcome, release and missing rollback. The first correction still read like a task log and implied previous user access. Recheck caught both and the author revised the summary and history.

Independent final recheck cleared the corrected inventory after two revisions. A separate reviewer passed the fresh three-row preview and excluded the contradictory title-only row from submission, leaving the locked text and manual pause untouched.
