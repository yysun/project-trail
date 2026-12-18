# PeekPal intention benchmark

Base e645bd06daf84ff39b2bea4b3dbfc956cbb3e0ba. Clean entry. Local-only, reversible TypeScript scripts, no one-way changes. No .docs index exists. The app and prototype remain untouched.

## Phased Tasks

### 1. Establish local access
- [x] Bounded probe (two minutes). Inspect installed Codex app-server's list and full turn shapes for the selected checkout only, plus loopback Ollama version, model locality and a tiny schema response. No raw text output. If access or shapes fail, diagnose and review any material change before dependent implementation. Missing clarification evidence is a measured reader gap.

### 2. Read project evidence
- [x] Add scripts for read-only Codex stdio RPC with pagination for archived and active history, exact real checkout and registered Git worktree paths, current account, top-level user sources, stable IDs, timeouts and teardown. Keep source kinds distinct. Compare timestamp and normalized message matches conservatively, report missing, ambiguous or unmatched cases without exporting text. Add fixture tests for selection, paging, content filtering and gaps.

### 3. Measure blind extraction
- [x] Add a separate internal benchmark script. Reuse the snapshot reader. Pass only anonymous numbered Mac message text grouped by session, including context, to fixed loopback /api/chat with schema, no tools, no redirects and local model checks. Disable thinking if supported. Extract independent goals with source IDs and explicit acceptance/verification claims, then consolidate across chats using only extracted candidates. Bound context/output, timeouts and malformed responses. Keep errors visible. Never supply reference counts, titles, labels, mappings or session names.
- [x] Score each predicted group against at most one reference by shared source IDs (set F1 >= 0.5, deterministic descending F1 greedy matches). Report this proxy separately from semantic assessment of titles, report extras and missed goals, flag invalid IDs and audit positive claims against the snapshot. Reconciliation cannot invent evidence. Test with isolated data, including competing matches, invalid responses and remote models. Provide aggregate results and sanitized diagnostics. No raw durable outputs.
- [x] Update README.md and npm scripts. Bound the experiment to this workday, 30 local inference requests and 15 minutes per complete run. No model tuning against labels. Retain the reproducible benchmark as an internal npm entry point with tests and documentation, discard scratch probes.

### 4. Validate outcomes
- [x] Run npm run check and the matching E2E spec. Record measurements, limitations and decision in the story evidence.

Probe outcome: Codex 0.178.0 returned 11 active and zero archived indexed threads. The list has null threadSource, so read each thread's metadata for explicit user classification before turns. Check attachedToThreadId using the installed experimental fields. Parse send_user_message_question_reply answers only. Ollama 0.40.21 identified local Gemma 4 and completed a synthetic schema request with thinking disabled. Standard sandbox blocks loopback and server startup, so run live checks with scoped permission.

Milestone 4acb59e. Reader typecheck and three synthetic tests passed. Live read found all 11 chats and 14 clarification replies. Count same-minute wording differences separately. For semantic review, inspect only candidate indices, short sanitized goal keywords and source references after prediction. Do not print free-form generated text.

### Bounded recovery for long chats
The first live run stopped after one 87-message request with no score. Ollama logged 3,072 decoded tokens (the output ceiling). Keep the same instructions and score. Before retrying, surface safe phase, completion and row counts. On confirmed output truncation only, bisect the affected batch in chronological order and include both batches in the existing reconciliation pass. Use batch numbers so same-chat chunks can be reunited. Never drop a message, count all calls, and fail closed at the budget or if reconciliation truncates. Test this recovery with a synthetic truncation. No score thresholds, samples or safety checks change.

Milestone b0fac12. Eight synthetic and snapshot benchmark checks and typecheck passed. The first complete run rejected all eight merge proposals. Add counts by rejection reason and missed acceptance, then measure the same model, inputs and scoring rules again during E2E. Distinguish the two runs in the evidence.

Milestone 2e23a9b. Confirm worktrees still belong to this Git repository before listing chats, and redact invalid claim IDs. Both isolated regressions passed on independent recheck. The full npm check passed strict TypeScript, all 18 tests and the Vite build.
