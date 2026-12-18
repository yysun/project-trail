# Studio-only URLs

Base cef8254c5a444f7213a1f8863a41b5696f4d1aff. The user explicitly requested retiring Examples and removing #trail. Keep unrelated history and benchmark work unstaged, including its README paragraph. No writes to the Studio library. The app loses the sample viewer.

## Phased Tasks

### 1. Serve Studio as the only interface

- [ ] Remove sample markup from the app, the viewer and virtual modules. Keep the logo and Studio styles. Exclude the standalone prototype from dev serving and the static bundle. Retain the CLI import for separately supplied data.
- [ ] Use shared path links in the browser and CLI. Normalize legacy personal bookmarks, retain stable IDs and keep encoded names within one segment. Handle back and forward without losing board context. Test path generation, compatibility and CLI links.
- [ ] Update README and skill navigation. Run npm run check, inspect build output and exercise the browser scenarios in the matching test file.

AR risk: non-low — browser and CLI links change together, and a private snapshot must leave the app.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

Use ID paths for dot-only names, test URL encoding on reload, and verify that Vite cannot serve the standalone design through either its directory or HTML path.

### 2. Remove the underlying example data

The user clarified that saved Studio history and the standalone design file must stay. Keep the design byte-for-byte intact, including embedded history. Remove separate data files. Do not rewrite Git history or discard unrelated work.

- [ ] Check that the local draft matches the saved drafts via CLI. Verify the design matches the original and remove the two example JSON files from the checkout. Use Trash for ignored data where available. Keep the original offline import and benchmark code compatible with a separately supplied private source. No implicit reads from Studio, model calls or weaker input pin.
- [ ] Replace sample-dependent tests with generated in-memory inputs covering the same behavior. Keep the one-time import's completeness, private draft checks, citation ownership, replacement, deduplication and calendar tests. Update stale prototype references.
- [ ] Run the full check on the isolated delivery files. Verify CLI revisions and browser outcomes without any dependency on the standalone design or deleted fixtures.

AR risk: non-low — expands retirement to private inputs and offline tooling that shares evidence with Studio.
AR review round: 2; reviewer: reused
AR passed: no blocking architecture flaws

The digest for all 66 draft records matched the local draft through the CLI. Require an explicit external TRAIL_SNAPSHOT path for historical tools, keep the production pin and skip the optional history comparison when absent.

AR risk: non-low — the preserved design embeds private history and must stay outside Studio and its bundle.
AR review round: 3; reviewer: reused
AR passed: no blocking architecture flaws
