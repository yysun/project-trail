# ProjectTrail TypeScript scaffold

December 18, 2026

Prototype bundling and browser grouping were superseded by [Studio-only URLs](studio-only-routes.md).

The [local app](http://127.0.0.1:43173/) now runs from a private npm project with strict TypeScript, Vite and browser DOM APIs. Run `npm ci` and `npm run dev` from the repository root.

The [standalone prototype](../../../../../docs/design/index.html) remains intact and supplies both curated datasets. The [snapshot reader](../../../../../scripts/snapshot.ts) parses the embedded JSON without executing the prototype. Changes to the two declarations may require a reader update. Both the prototype and the built app contain real prompts and must stay local.

Port 43172 was occupied by the existing Python server. Vite uses 43173 so both can run together. Browser group edits stay separate on each port. No saved groups were migrated.

## Verification

`npm run check` passed strict type checking, six tests and the production build. The snapshot covers eight projects, 62 intentions and 375 source messages. The in-app browser checks followed all four paths from the [product brief](../../../../../docs/product.md#what-to-validate-next).

| Decision | Evidence visible in the app |
| --- | --- |
| Restore the router to Skill? | Runner retained a copy. Removing Skill’s scripts alone gives no reason to restore it. |
| Finish the YAML requirement? | The original request links to the JSON replacement and back. Runner still uses `world.json`. |
| Is the second monitor live? | The server publishes stories. A live display connection remains unverified. |
| Did the user accept the filter? | The source prompt chooses tabs. Acceptance of the delivered filter remains unconfirmed. |

## Open question

The timed reader trial has not run. Ask a returning developer to answer each question within 15 seconds and open its evidence. The proposed threshold is three correct answers out of four with no false claims of delivery or acceptance. Live ingestion, monitoring and model calls remain outside this trial.
