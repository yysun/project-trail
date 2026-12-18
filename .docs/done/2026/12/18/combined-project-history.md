# Combined project history

## Summary

Explicit history reads combine local Claude Code and Codex evidence. A read-only Codex index lookup recovers missing user timestamps. A refresh fills null dates on unchanged citations. It preserves IDs, decisions and existing dates.

## Verification

[Live CLI trials and coverage limits](../../../../tests/test-combined-project-history.md)

VR risk: non-low — private transcript ingestion and persistent timestamp backfill.
VR review round: 2; reviewer: reused

1. Complete. Combined reads distinguish providers and report gaps, undated messages, eight queued commands and ten structured answers.
2. Complete. Synthetic reader and CLI tests excluded generated, foreign and unverified content. Malformed records produced gaps. No additional dependency or model call.
3. Complete. CLI tests preserved IDs, mixed citations, decisions, Codex-only operation and atomic conflict handling. The import cap remains unchanged.
4. Complete. Isolated CLI imports and inventories agreed on 226 PeekPal and 290 Project Manager messages. ET documented comparison limits and ten skipped Codex threads.
5. Complete. Verified creation times fill missing user dates only. Missing, incompatible, ambiguous and conflicting index cases preserved unknown dates. Diagnostics separate scan recoveries from stored repairs.
6. Complete. Project Manager recovered 178 direct and six unique alternate matches. Independent checks verified all 408 Codex dates, including 221 unchanged PeekPal dates. Replay added and backfilled zero. All citations, Claude sources and decisions survived.

All plan tasks complete. AR and CR passed. Type checking, 51 tests, build and all four ET scenarios passed.

VR passed: all acceptance criteria complete

## Notes

The installed CLI and skill link to this checkout. The user-level library had no saved projects to repair. The trial backfilled a private pre-fix import and removed it after verification. Future explicit reads use the optional fallback in 217e0f8. If the private SQLite schema changes, unmatched times stay unknown.
