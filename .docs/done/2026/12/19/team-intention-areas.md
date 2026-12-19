# Show team intentions in the three standard areas

## Summary

A localized team label travels with the intention. The board, search and PDF use the reviewed area, topic, current position and goal. Private notes stay in the detail view. Existing open goals can be updated in place.

## Verification

AR risk: non-low — persisted edits, CLI, Studio and PDF share a compatibility and privacy boundary.
AR review round: 1; reviewer: new

AR passed: no blocking architecture flaws

CR risk: non-low — shared CLI, Studio and PDF behavior and persisted team reviews.
CR review round: 3; reviewer: reused

CR fixed: corrected personal title handling and preserved full public goals; rerun result passed

VR risk: non-low — shared CLI, Studio, PDF and stored reviews.
VR review round: 1; reviewer: reused

1. **Complete.** Isolated Studio showed one goal per area. Export contained all three sections and localized markers. The CLI rejected `Team` as a fourth area.
2. **Complete.** Rename and unrelated notes preserved the marker and classification. Search found the expected summary. Export excluded both private strings. Test 67 covered multiline goals, escaping and reclassification.
3. **Complete.** IDs remained stable without chat or personal decisions. The prior CLI read all three records. Tests 42, 61, 67 and 80 covered imported history, manual goals, personal takeover and legacy refresh.

All plan tasks are complete. `npm run check` passed all 89 tests and both builds. I reviewed the supplied Studio observations, isolated script and test log without accessing live data or changing checkboxes.

VR passed: all acceptance criteria complete

## Notes

Older readers still show title and note. Classification appears after a team review in the updated Studio. No existing private notes are parsed to populate public fields.
