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
- [ ] Run npm run check. Execute .docs/tests/test-project-group-pdf.md. Use the in-app browser for UI checks and isolated local Chromium for PDF capture and page inspection, which require print automation. Generate private samples under ignored, server-denied .local/ and inspect all pages. Do not commit them.

AR risk: non-low — A saved PDF can expose private history outside Studio.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

The five-minute probe passed in local Chrome. All four pages had selectable text, page numbers and repeated section headings. All 25 start/end pairs stayed together, including 1,750 unbroken characters. Removed the fixture. Try 9.5 pt body text per layout feedback and inspect dense pages at actual size. Use project names without parent folders in the report.
