# Studio only, with direct URLs

A developer following a link should always reach the same personal library. A second viewer can open different data under the same group name.

- [ ] Remove the Examples viewer, entry points, bundled prompts and browser-only grouping from the app. Retired example fragments go home without modifying personal data. Static preview offers startup guidance only.
- [ ] Studio and `trail open` use direct paths for home, all intentions, projects, groups and individual intentions. Support refresh, back, forward, duplicate and encoded names, and existing personal hash bookmarks. Resolve legacy personal IDs in place.
- [ ] Keep Studio layout, filters, dates, editor access and CLI data behavior intact. No library or browser storage migration.
- [ ] Remove the local sample draft and benchmark JSON fixture. Keep docs/design/index.html byte-for-byte intact as the standalone design reference, including its embedded content. Exclude it from the Studio server and bundle. Preserve saved Studio history and decisions. Offline tools must never substitute live library data for missing inputs. Tests use synthetic inputs only.

Supersedes the example navigation and URL portions of the Projects home and named URL records. Update README and the linked ProjectTrail skill. No open decisions.
