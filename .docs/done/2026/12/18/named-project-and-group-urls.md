# Named project and group URLs

Example navigation and fragment URLs superseded by [Studio-only URLs](studio-only-routes.md).

## Summary

ProjectTrail and `trail open` now use readable names for projects and groups. The example project `#agent-world` and group `#group/agent-world` have distinct addresses. Local links use `#trail/project/…` and `#trail/group/…`. Opening an old ID bookmark replaces its URL in place.

## Verification

- `npm run check` passed on an isolated export of the staged changes with Node 22.23.4. TypeScript, all 46 tests and the production build passed. The working tree also passed with two additional tests from unrelated work.
- The in-app browser opened `#p-3` as `#llm-runtime`. Reload, project switching and Back preserved the expected views. Both built-in group bookmarks opened their named URLs.
- In a temporary workspace, the browser and CLI distinguished a project and group with the same name and two projects named Client. A Unicode name containing a slash and hash survived reload. Renaming a group updated the open URL, and the old ID link reopened the renamed group.

This change had direct verification and no separate formal VR result.

## Notes

IDs remain stable in storage and intention links. When names collide within a category, the URL includes the ID. Name-based bookmarks follow the current name, so update them after a rename. No data migration is required.
