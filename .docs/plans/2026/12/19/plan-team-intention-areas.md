# Classify requirement-backed goals

Base 6422f6db246c1e86f8c44d1b8a4302c76569b7fb. Use the existing revision-checked edit with an optional team record alongside the evidence note. Presence flags team origin. Store the reviewed area, topic, goal and summary separately from private notes. Older v1 readers ignore extra edit keys and still see a valid note. No change to proposal evidence validation, format version or migration. No one-way change. A later personal proposal takes precedence. Avoid heuristics based on title or note text.

## Phased Tasks

### 1. Keep team origin independent from classification

- [x] Validate optional team data in core and pass through the CLI. Reuse a single projection in Studio, search and reports. Keep localized title markers without duplicating them.
- [x] Update the skill, review guidance and reference. Add regression coverage for typed edits, legacy records, classification, counts and note privacy. Rebuild the shipped CLI.
- [x] Run npm run check and the isolated CLI and Studio scenarios in test-team-intention-areas.md before updating live records.

Milestone d4ddfae passed typecheck and nine report tests. Subsequent review corrected stale title flags on personal takeover and preserved literal references and multiline goals. The final shipped build passed npm run check (89 tests). In an isolated three-goal library, the CLI rejected Team as an area and the prior CLI read all three goals. The in-app browser showed one goal per filter, the renamed marker once and one summary search result. Export included all three sections and no private note text.
