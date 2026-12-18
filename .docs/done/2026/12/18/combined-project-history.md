# Combined project history

## Summary

Explicit history reads now collect local Claude Code and Codex evidence together. Existing workspaces, decisions and Codex citations remain compatible.

## Verification

[CLI trials and coverage limits](../../../../tests/test-combined-project-history.md)

VR risk: non-low — private transcripts and persistent citations.
VR review round: 1; reviewer: reused

1. Complete. Combined reads distinguish providers, preserve unknown times and expose counts and gaps. Project Manager included eight queued commands and ten individual answers.
2. Complete. Reader fixtures and independent CLI checks excluded generated, unscoped and unverified evidence. Malformed rows counted as gaps. No Claude process, inference, browser import or dependency added.
3. Complete. CLI tests preserved Codex IDs, decisions, mixed citations and Codex-only operation. Conflicts aborted writes. The existing import cap remains in force.
4. Complete. Isolated live imports yielded 226 PeekPal and 290 Project Manager messages. Replay added zero. Inventory agreed. ET recorded missing timestamps, skipped threads and comparison limits.

All plan tasks complete. AR and CR passed. Type checking, 42 tests and build passed.

VR passed: all acceptance criteria complete

## Notes

The installed CLI and skill link to this checkout. The trial left the personal library untouched. Older Codex messages can lack timestamps. Review their original chat before inferring decision order.
