# ProjectTrail

Follow an idea across AI coding sessions and repositories, from the first request to the decision that stands today.

[Product brief](docs/product.md) · [Design and evidence](docs/design/README.md) · [Standalone prototype](docs/design/index.html)

## Run locally

Use Node.js 22.18+ on the 22.x line, or Node.js 24+, with npm.

```sh
npm ci
npm run dev
```

Open [Projects](http://127.0.0.1:43173/). In [Agent World](http://127.0.0.1:43173/#g-aw), select **Superseded** and follow the YAML requirement to `world.json`. In [PeekPal](http://127.0.0.1:43173/#g-pp), choose **Trace handoff** to check what reached the server and what remains unverified on the display.

**Keep the app and its build local.** Both contain real prompts from the eight sample projects. The app reads no live chats and makes no model calls. Only group names, IDs and membership are saved in the browser. Groups saved under the standalone prototype or port 43172 stay separate from the app on port 43173.

## Development

The app uses strict TypeScript, browser DOM APIs and Vite. Edit the interface in [index.html](index.html), [src/main.ts](src/main.ts) and [src/style.css](src/style.css). [src/history.ts](src/history.ts) connects intentions to evidence and keeps shared histories intact across project filters.

[scripts/snapshot.ts](scripts/snapshot.ts) reads the two embedded JSON objects in the standalone prototype for Vite and the tests. If their declarations change, update the reader and rerun the checks. The standalone HTML still opens directly without npm.

| Command | Purpose |
| --- | --- |
| `npm run check` | Type-check, run the tests and build into `dist/`. |
| `npm test` | Check snapshot coverage, source links and the four decisions from the product brief. |
| `npm run preview` | Serve the build locally after stopping the dev server. |
| `npm run format` | Format app code, tests and configuration. |

The tests check the evidence available to the reader. The [15-second reader trial](docs/product.md#what-to-validate-next) still needs a returning developer.
