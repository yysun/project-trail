# Discover goals from chat and requirements, verify delivery selectively

Team update storage is superseded by [team-intention-areas](req-team-intention-areas.md). The optional verification trigger is superseded by [mixed-intention-timeline](req-mixed-intention-timeline.md). The discovery boundary still applies.

A returning developer can miss a request buried in chat. Requirements helped locate three overlooked requests in PMS3. Reading every delivery record by default mixes planned scope with implementation work. Removing delivery sources altogether would lose specific verification results.

## Acceptance

- [x] Default project and group discovery uses human messages and relevant .docs/reqs Markdown. Without REQ, chats suffice. Respect explicit evidence limits. Discover intentions without listing, searching or reading Done or Git history, including when requirements are absent.
- [x] Use .docs/done and local Git messages only for a concrete verification question about an identified goal. Limit reads by story, outcome or revision across relevant selected members. Preserve missed, partial, conflicting or reversed results. No new intentions from those reads.
- [x] Use REQ to surface overlooked human requests and intended checks. A clear requirement can establish a team goal with no personal request. Include it under a localized team label, consolidate shared outcomes, and preserve owner-local human citations and existing decisions. A checkbox, DD, GC or technical verdict cannot supply acceptance. Require explicit endorsement at the stated scope.
- [x] Apply the same boundaries during independent review and recheck. Preserve privacy, report coverage and incomplete reads, handle oversized inputs, and keep lookup, import, Memory, editing, persistence and exports unchanged. Document and verify the correction on isolated cases including PMS3.

## Boundaries

This correction replaces this story's earlier default of reading delivery sources during discovery. Update the installed skill, intention review, docs/reference.md and both quick starts. No other story or living doc is superseded. No new CLI, schema, UI, external provider, benchmark, background scan or full group refresh. No blocking questions.
