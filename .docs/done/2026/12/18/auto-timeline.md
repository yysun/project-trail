# Automatic timeline scale

## Summary

Studio and PDF exports now use the finest calendar scale that fits the whole scope in eight columns. Both views preserve gaps and sort intentions within each category by first prompt. The PDF timeline stays between the title and outcome.

## Verification

VR risk: non-low — Calendar boundaries and counts must agree across Studio and PDF.
VR review round: 1; reviewer: reused

1. **Complete.** Toronto and UTC tests cover every scale transition, inactive periods, Monday starts, New Year, DST and leap day. The 16-year sample rendered eight labeled ranges.
2. **Complete.** Independent counts and latest markers matched all 364 intentions. Tests cover undated and empty scopes. Search, folding and draft changes preserved the axis.
3. **Complete.** Desktop, 390px and A4 checks confirmed aligned dates and readable counts. The printed samples preserved exact dates at coarser scales. Sorting tests and the Shiqu comparison covered first and last dates and undated rows.
4. **Complete.** At revision 54, filtered exports matched the full boards for PeekPal, Shiqu and Agent World across four days, eight weeks and five quarters respectively. Searches survived return. Private source text was absent. The retained PeekPal PDF matched the verified 12-page capture byte for byte.

All plan tasks are complete. AR and CR passed. `npm run check` passed 77 tests and the build. `docs/reference.md` reflects the new behavior.

VR passed: all acceptance criteria complete

## Notes

The scale uses local calendar boundaries. Histories longer than eight calendar years use consecutive year ranges. No settings or saved records changed. The private PeekPal review PDF stays outside Git.
