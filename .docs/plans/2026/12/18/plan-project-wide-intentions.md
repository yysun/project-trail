# Project-wide intentions

Base 47a84618eb5962744c2f0e3fceb6e2ba09d15b1e. Clean entry, no .docs index. Remote inference is explicitly requested. The data sent and subscription usage cannot be undone. No additional provider, migration or project-wide product change. Reuse the proven Codex transport and digest. Budget two unchanged two-call runs this session, at most 180 seconds per call. Retain the tested npm experiment and sanitized report only. No tuning between runs or calls to remeasure the baselines.

## Phased Tasks

### 1. Establish parity and input bounds
- [x] Check the frozen digest, message count and combined input size offline. Require group input under 48 KiB and the complete second input under 128 KiB. Prior CLI 0.178.0 supports schema output, sign-in confirmed. Stop on missing authorization, input drift or overflow.

### 2. Test an isolated pair of calls
- [x] Reuse subscription auth, CLI isolation and output validation. Add an explicit internal npm script. Pass 1 sees numbered chat boundaries, IDs and all messages, returns titles and source groups. Pass 2 sees original messages and those frozen groups only. Require exactly one decision per group with accepted and verified IDs or zero. Reject structural errors. Use existing citation validation and scorer without altering any match rules. Never count invalid references as support.
- [x] Test input isolation, immutable membership, separate decisions, malformed or partial results and citation handling. Document usage in README.md. Keep the legacy commands unchanged.

### 3. Measure without an answer key
- [x] Run npm run check and the matching E2E scenarios. Record comparative results and practical examples in .docs/reports/2026/12/18. Separate changes seen on this known sample from generalization and single-factor effects.

Offline probe passed. The ordered Mac sample matches the subscription pin. Numbered chat arrays contain 202 messages in 11 chats and the first input is 26,027 bytes before instructions.

Implementation milestone f6a2b85. Typecheck and eight focused tests passed, including malformed output, frozen groups and source membership checks.
