# Catch drift in saved intentions

A reader can see a plausible history under a contradictory outcome. A reviewer given only human messages can mistake the assistant's reinterpretation for the user's change of mind.

- [x] Check each existing outcome against its own visible title, current position and history before edits, including unchanged and partially refreshed rows. Check the proposed row and actual saved result. Keep personal decisions distinct and report conflicts outside scope.
- [x] Retain in-scope assistant replies alongside requests and corrections for both author and reviewer. Catch where the assistant changed the goal, constraint or claimed result. Preserve gaps when unavailable. Assistant text supplies context only.
- [x] Keep the analysis path private and read-only unless saving or importing was authorized. Preserve existing library shape, human citations, counts, normal CLI outputs, project boundaries and packet-only limits.

Update ProjectTrail instructions, reference and writing guide. This refines the saved-label and human-only context rules of the prior skill story. No migration, account access changes, automatic repairs, new public command or review of the live library. No blocking questions.
