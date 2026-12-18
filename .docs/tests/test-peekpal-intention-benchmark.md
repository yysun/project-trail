# PeekPal intention benchmark E2E

1. With a signed-in local Codex and sibling peeky-pal checkout, run the documented reader on that checkout. Expect aggregate active/archived counts, attribution and Mac snapshot coverage or explicit gaps. No transcript text, identity or changes to conversations. A missing checkout must fail without falling back to another project.
2. With the installed local gemma4:e4b, run the documented benchmark. Expect 202 Mac messages, 11 sessions, no server prompts, bounded calls, timing, evidence checks, one-to-one recovery against 25 references and reviewable misses and extras. Check claim audit, terminal output and Git status for leaks. Record actual results even for a no-go.
3. Verify both internal commands stay outside the browser build and the standalone prototype is unchanged.
