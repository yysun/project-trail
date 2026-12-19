# Project and group PDF

## Summary

Studio now exports a full saved scope from either board view. The preview separates shared goals, suggestions and personal decisions, then uses browser printing to save a PDF. Returning restores the board. Review samples stay outside Git.

## Verification

Node 22.23.4 and Chrome 159 on macOS. Checked the Studio flow in the in-app browser and captured the PDFs separately with Playwright 1.62.1. All 101 group entries kept their title, summary and decision together on one page. See the [scenarios and observations](../../../../tests/test-project-group-pdf.md).

VR risk: non-low — Local exports can expose private history or misstate decisions.
VR review round: 1; reviewer: reused

1. Complete. Filtered board and Source prompts exported the full scope. Return preserved the filter. Chromium captured the PDF and the print button invoked browser print. The native save dialog was not automated.
2. Complete. Verified all 49 PeekPal, 52 Agent World and 25 Mac titles in selectable PDF text. Tests cover shared ownership, manual precedence, unclassified goals and separate drafts.
3. Complete. Rendered pages show connections, timelines, history, repeated headings and page numbers. Synthetic checks covered missing dates and long text.
4. Complete. The board is detached during preview. Private markers were absent from the document and PDF. No writes occurred.
5. Complete. Private samples match the checked captures exactly. PeekPal has 11 pages and Agent World has 14. All plan tasks are complete, CR passed after correction, and all 70 tests and the build passed.

VR passed: all acceptance criteria complete

## Notes

The layout is open for user review. The samples use A4 portrait and 9.5 pt body text. The export omits raw prompts and counts the 66 alternate PeekPal drafts separately. Saved analysis can still include private project details and source references.
