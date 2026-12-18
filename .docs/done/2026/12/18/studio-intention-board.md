# Studio intention board

Example navigation and fragment URLs superseded by [Studio-only URLs](studio-only-routes.md).

## Summary

Studio's flat list hid prompt dates and made it difficult to follow decisions across repositories. Saved groups and projects now use the same aspect filters, category headers, status markers and row components as the design examples. The overview derives its timeline from saved citations. Source prompts, alternate drafts and editing remain available.

## Verification

- A clean export of the staged files passed `npm run check` with Node 22.23.4, including type checking, 62 tests and the production build. The working tree passed 64 tests including two unrelated benchmark tests.
- In the in-app browser, Agent World showed 28 intentions, 107 prompts and 51 sessions from Oct 25, 2025 through Dec 15, 2026. All five quarter labels fit at 390 pixels. Superseded returned three histories. The YAML and JSON histories linked both ways and the group retained its filter on return.
- PeekPal Mac showed 25 intentions and 66 separate drafts. Engineering showed six intentions. Storytelling showed daily counts of 14, 3 and 3 for automatic story generation. Collapse and expand worked.
- Checked comparison, the source count and the separate example route. Opened and cancelled the group and intention forms without saving.

## Notes

Short histories show daily counts. Longer histories use up to five active calendar periods and retain the exact dates per row. Missing times stay undated. No migration or reanalysis was needed. No separate formal VR verdict was issued for this change.
