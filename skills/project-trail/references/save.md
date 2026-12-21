# Save reviewed intentions

Submit only authorized, reconciled rows. Keep reviewer comments and intermediate drafts out of the library. Check `trail intention list SCOPE` and `trail intention show ID` for matches by owner, intended outcome and evidence, including renamed goals. Skip unchanged reviews. For either review type, preserve the visible history first. If a turning point cannot fit, flag the limit and withhold the row.

Send JSON on stdin. Start with the analyzed revision and use each returned revision for the next write. On conflict, reread and reconcile. Recheck proposals affected by changed evidence or manual decisions before retrying.

Both review types replace snapshots. Carry forward unchanged fields on a targeted refresh, including citations, history, dates and any suggestion. Omitting `outcome` clears the suggestion. When writing these fields with limited evidence, use `Unresolved` for unclear direction and the last known request or decision for `summary`. Use the [area and outcome values](intention-review.md#classify-each-goal) in English. Keep raw messages, secrets and machine-specific paths out of all fields.

## Personal

Send one object per owner to `trail intention apply PROJECT`. Omit `id` only for a new intention.

```json
{
  "revision": 7,
  "intentions": [{
    "id": "i-existing",
    "title": "Resume on demand",
    "summary": "Listeners can resume on this phone. Cross-device playback is untested.",
    "decision": "Listeners lost their place.\nAfter autoplay interrupted browsing, the team added a Resume button.\n\nPlayer .docs/done/resume.md · same phone only",
    "ids": ["s-request", "s-choice"],
    "source": "s-choice",
    "accepted": null,
    "area": "Features",
    "category": "Playback",
    "outcome": "Survived"
  }]
}
```

Use only saved human IDs from this project. Include the decision or open question's `source` and any explicit `accepted` citation in `ids`. Keep shared history. Verify other members' evidence in its own project.

Keep `decision` within 2,000 characters. Studio and PDF show text before the first blank line. Separate visible paragraphs with `\n`, without IDs, headings or status labels. After `\n\n` put supporting evidence with constraints, limits, member-relative paths, hashes and cross-project message references.

## Team only

Match by owner, requirement paths and outcome. For a new goal run `trail intention create PROJECT TITLE` with the localized team prefix and **no source IDs**. Use the returned revision for `trail intention edit ID`. Include a private evidence note (up to 2,000 characters) and the full review. Never attach a personal action.

```json
{
  "revision": 8,
  "note": "API .docs/reqs/2026/05/06/export.md · receipt export requested for expenses",
  "team": {
    "label": "[Team]",
    "area": "Features",
    "category": "Receipts",
    "goal": "Let customers download receipts.",
    "summary": "The team requested downloadable receipts for expense claims.",
    "evolution": "Customers needed copies of their receipts for expenses.",
    "outcome": "Unresolved",
    "requirementDates": ["2026-05-06"]
  }
}
```

Use the title language for the label. Keep the original aim in `goal`, current position in `summary` and public history in `evolution` (up to 4,000 characters, newline between paragraphs). Put references and source gaps in the note.

For each distinct cited requirement in order, use its explicit original date or dated archive folder (`YYYY/MM/DD` or `YYYY-MM-DD`). Record `YYYY-MM-DD` or `null` if unknown. Repeat days for separate requirements. Never substitute an example, test, commit, edit or review date.

## Read back

Read back every returned ID with `trail intention show ID`. Have the reviewer [recheck the actual saved label and text](intention-review.md#check-the-saved-row-first) against each other and the reviewed row. Flag discrepancies before declaring success. Verify area, topic, citations and prior decisions. Check the latest team review, dates, note, label and absence of invented chat citations. Recheck the scoped list for duplicates, lost goals and product direction. Report changes and uncertainty. For a staged incremental run, [complete its checkpoint](incremental.md#complete-the-run) only after readback passes.
