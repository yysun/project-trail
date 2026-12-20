# Refresh intentions from changed evidence

A returning reader needs the same decisions and caveats without handing every old conversation and document to the model again. The dangerous failure is a quiet missed correction.

- [x] Compare chats (both speakers, stable IDs, order and edits), REQ and Done (paths and content), and local Git (per checkout) against the last successfully analyzed snapshot. Detect late arrivals, removals, rewrites, unavailable sources, group scope changes and manual edits. Distinguish missing coverage from unchanged evidence.
- [x] Track the last read separately from completion. Keep project facts isolated within project and group runs. Previews never write. Interrupted or failed review must leave evidence pending, stale completions must fail, and changes after a scan must remain discoverable. Preserve personal choices, human citations, source limits, discovery boundaries and existing workspace format.
- [x] Use the bundled CLI and installed skill. With no changes return the previous analysis. Otherwise find new and affected goals, retrieve relevant historical evidence, review all four fields, check inventory-wide omissions, collisions and contradictions, and save only authorized changes after review. Do not drop assistant drift.
- [x] Compare full and incremental analysis on identical isolated evidence. Require zero missed material changes, lost decisions or citations, incorrect labels or unnecessary rewrites in the fixture, and target at least 70% less evidence sent to analysis. Report the measurement boundary.

No external calls, background work, new public CLI contract, migration or dependency engine. Reversible private cache only. Update ProjectTrail, its evidence and save guidance and docs/reference.md. No prior acceptance contract superseded. No open questions.
