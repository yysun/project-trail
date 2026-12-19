# Studio and PDF outcome counts

## What changed

A reader could see **Survived** in a row and have to select **Accepted** to find it. The board and PDF now count the displayed outcome. Personal decisions appear under **How it evolved**. A decision without a separate outcome leaves the outcome blank and contributes to the unlabeled count.

Project names, outcomes and decisions align at the bottom of their respective columns. The narrative text starts at the top. The [skill](../../../../../skills/project-trail/SKILL.md) and its review instructions ask for the original intention, supported turning point and resulting direction in the first paragraph. Supporting evidence stays in the detail view.

## Verification

- `npm run check` passed type checking, all 85 tests and the build, including the bundled Studio executable.
- In an isolated four-intention group, the dropdown and full PDF preview both counted two **Survived**, one **In app** and one unlabeled intention. Selecting **Survived** retained the accepted row. Selecting **In app** retained the paused row. Search and aspect filters narrowed the dropdown counts while the PDF kept the full group.
- In-app browser checks measured matching bottom positions for the project, outcome and decision on the board and with print styles enabled. A sample PDF was generated during the layout checks.

## Existing libraries

The change requires no schema migration or bulk analysis. Existing text stays intact. The [refresh guidance](../../../../../docs/reference.md#when-to-refresh-an-analysis) covers older paragraphs that omit the turning point. No saved user analyses were refreshed during verification.
