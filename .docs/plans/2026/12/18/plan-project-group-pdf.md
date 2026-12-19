# Project and group PDF

Base b1c4799f3913236e590944bb66a1a13801607c66. No one-way changes. Remove the Studio entry and print module to roll back. Review layout only in this cycle.

Reuse the existing scoped items and overview index at click time. Render escaped, selected fields into a separate printable view. Hide the board completely in print, preserve its state on return. Reuse the calendar and status helpers where semantics match. Group related categories by their saved names and show ownership, without inferring links. Use saved decision explanations for history, with curated steps or explicit gaps when needed. Keep manual decisions separate. Count archived alternative drafts without adding them to the narrative. Avoid a server renderer, new runtime dependencies or a new data contract.

## Phased Tasks

### 1. Validate local pagination
- [x] In a disposable synthetic HTML fixture, spend at most five minutes checking installed Chromium print-to-PDF for selectable text, repeated section context, page numbers, intact normal rows and long text wrapping. Stop for architecture review if unsuitable. Remove the fixture when done.

### 2. Export a full saved scope
- [x] Add the Studio action, local preview, return and browser print controls in src/workspace.ts with dedicated report rendering and scoped print CSS. Handle empty scopes, long labels, unknown areas and undated citations.
- [x] Add Node tests for counts, scope, attribution, decision precedence, draft isolation, timeline, escaping and sensitive field exclusion. Explain save, scope and limitations in docs/reference.md.

### 3. Check the reader's result
- [x] Run npm run check. Execute .docs/tests/test-project-group-pdf.md. Use the in-app browser for UI checks and isolated local Chromium for PDF capture and page inspection, which require print automation. Generate private samples under ignored, server-denied .local/ and inspect all pages. Do not commit them.

AR risk: non-low — A saved PDF can expose private history outside Studio.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

The five-minute probe passed in local Chrome. All four pages had selectable text, page numbers and repeated section headings. All 25 start/end pairs stayed together, including 1,750 unbroken characters. Removed the fixture. Try 9.5 pt body text per layout feedback and inspect dense pages at actual size. Use project names without parent folders in the report.

Implementation milestone 66d5a08. TypeScript and all three report tests passed. Full suite and live verification pending.

Correction milestone fdc9ad4. Rechecked TypeScript and all three focused tests. A three-page synthetic export excluded a private marker from both document and PDF, preserved 3,930 consecutive characters and a Chinese title, and issued no write.

CR risk: non-low — Private histories and manual decisions appear in exported documents.
CR review round: 1; reviewer: reused
CR blocked: private source exclusion depends on a CSS selector and manual decision rows misattribute analysis.
CR review round: 2; reviewer: reused
CR fixed: detached private board and explicitly labeled proposals under manual decisions; rerun result passed

TT passed on Node 22.23.4. npm run check passed TypeScript, all 70 tests and the Vite production build.
