# Classify requirement-backed goals

Base 6422f6db246c1e86f8c44d1b8a4302c76569b7fb. Use the existing revision-checked edit with an optional team record alongside the evidence note. Presence flags team origin. Store the reviewed area, topic, goal and summary separately from private notes. Older v1 readers ignore extra edit keys and still see a valid note. No change to proposal evidence validation, format version or migration. No one-way change. A later personal proposal takes precedence. Avoid heuristics based on title or note text.

## Phased Tasks

### 1. Keep team origin independent from classification

- [ ] Validate optional team data in core and pass through the CLI. Reuse a single projection in Studio, search and reports. Keep localized title markers without duplicating them.
- [ ] Update the skill, review guidance and reference. Add regression coverage for typed edits, legacy records, classification, counts and note privacy. Rebuild the shipped CLI.
- [ ] Run npm run check and the isolated CLI and Studio scenarios in test-team-intention-areas.md before updating live records.
