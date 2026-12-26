# CGT Calculator

[![Tests](https://github.com/min-kim-careers/cgt/actions/workflows/test.yml/badge.svg)](https://github.com/min-kim-careers/cgt/actions/workflows/test.yml)

Upload your broker trade history and get realised capital gains, cost bases, holdings and dividends, ready for tax time.

**[Try it live](https://aussie-cgt.pages.dev/)** (click **Try sample data**, no files needed)

![Demo](./assets/demo.gif)

## Why
Working out capital gains from broker exports by hand is error-prone. Sells have to be matched to the right buy lots, and stock splits quietly break the cost bases.

## How it works
- **Lot matching.** Each sell is matched against buy lots by FIFO, LIFO or HIFO, which you choose. Partly used lots carry forward.
- **Split adjustment.** Lots bought before a split are rescaled (quantity × ratio, price ÷ ratio), so cost bases stay correct. The calculation code handles this and is tested, but the page can't take split data yet.
- **Multi-file upload.** Exports from several periods are normalised, merged and sorted before calculation.
- **Export.** Download the CGT, portfolio and dividend tables.

## Key design decisions
| Decision | Why | Trade-off |
|---|---|---|
| All calculation runs in the browser | Trade history is sensitive, and none of it leaves your machine | Only the last result is saved, in your own browser |
| Matching method is user-selectable | Different methods produce different tax outcomes | More states to test |

## Stack
SvelteKit (Svelte 5) · TypeScript · Tailwind · shadcn · Docker · nginx · Cloudflare Tunnel

## Run locally
Requires Docker. No keys needed.
```bash
docker compose -f compose.dev.yml up --build
```
Open http://localhost:8081. Click **Try sample data**, or upload the sample exports in `web/static/samples/`.

Type check:
```bash
docker compose -f compose.dev.yml exec cgt_dev_web-service pnpm check
```

## What I'd improve next
- Apply the 50% CGT discount for assets held more than 12 months
- Let users enter stock splits on the page
