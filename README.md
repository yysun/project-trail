# ProjectTrail

Follow an idea across AI coding sessions and repositories, from the first request to the decision that stands today.

[Product brief](docs/product.md) · [Design and evidence](docs/design/README.md) · [Interactive prototype](docs/design/index.html)

## Run locally

Open `docs/design/index.html` directly, or run this from the repository root for a consistent browser origin.

```sh
python3 -m http.server 43172 --bind 127.0.0.1 --directory docs/design
```

Open [Projects](http://127.0.0.1:43172/). Try [Agent World](http://127.0.0.1:43172/#g-aw) to follow a replacement decision, or [PeekPal](http://127.0.0.1:43172/#g-pp) to follow work between the Mac app and the server.

**Keep this snapshot local.** The HTML embeds real user prompts. Review and redact it before sharing or publishing. The prototype needs no account, dependencies, chat archive or model calls. It saves group edits in this browser only.
