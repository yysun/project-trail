# Shared ProjectTrail workspace

A returning developer can group projects in an assistant, review the evidence in the web app, correct an intention and keep the correction across refreshes. Today the curated view stores groups only in the browser and generated draft IDs are scoped to one run.

- [x] Ship a repository skill with natural-language workflows and a runnable trail CLI over the same TypeScript operations the local web app uses. Support explicit project registration, group membership and naming, inspection, decision updates and scoped web links.
- [x] Allow the host to read a selected checkout's Codex history on demand and submit cited proposals. Support ordinary manual intentions and explicit import of the existing PeekPal draft. Keep host proposals, user decisions and evidence distinct. No implicit model calls or verification.
- [x] Keep stable identity and human edits across proposed updates and restart. Support rename, accept, pause, abandon, reopen, merge and split without losing evidence. Reject invalid scope, broken links, ambiguous targeting and stale updates without partial writes.
- [x] In the existing app, show the same local projects, groups, intentions, citations and decisions, with group management, editable intentions and direct links. Reflect CLI edits without discarding a web form. Preserve the existing curated examples, their browser-only groups and old draft files.
- [x] Verify on isolated local data via the actual CLI and local server, a browser round trip, type checking, tests and build. Document setup, storage, privacy, limits and recovery in README.md.

No MCP, cloud backend, automatic ingestion, new model service, Claude history reader or unattended synchronization. No replacement of the example workspace or forced migration. No .docs index or living docs to supersede. Earlier benchmark records describe their original runs. No blocking questions.
