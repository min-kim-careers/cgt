# CGT Calculator

[![Tests](https://github.com/min-kim-careers/cgt/actions/workflows/test.yml/badge.svg)](https://github.com/min-kim-careers/cgt/actions/workflows/test.yml)

Upload your Betashares or Stake trade history and get realised capital gains, cost bases, holdings and dividends, ready for tax time.

**[Try it live](https://aussie-cgt.pages.dev/)** (Australia only. Click **Try sample data**, no files needed)

![Results for the sample data: realised profit, dividends, net capital gain by financial year, and each sale with its cost base](./assets/screenshot.png)

*Sample data.*

## Why
Working out capital gains from broker exports by hand is error-prone. Sells have to be matched to the right buy lots, and stock splits quietly break the cost bases.

## How it works
- **Lot matching.** Each sell is matched against buy lots by FIFO, LIFO or HIFO, which you choose. Partly used lots carry forward.
- **Split adjustment.** Lots bought before a split are rescaled (quantity × ratio, price ÷ ratio), so cost bases stay correct. Enter splits on the page, because broker exports leave them out.
- **Tax by financial year.** Losses come off gains first, starting with gains that don't get the CGT discount. The 50% discount then applies to shares held for more than 12 months, and unused losses carry forward.
- **Two brokers, many files.** Betashares CSV and Stake activity and income (XLSX) exports are converted to one format, merged and sorted before calculation.
- **Export.** Download the CGT, tax year, portfolio and dividend tables.

The matching method changes the result a lot. These are the net capital gains for the same sample trades:

| Method | 2024-25 | 2025-26 |
|---|---|---|
| FIFO (oldest first) | $1,240.40 | $23,682.85 |
| LIFO (newest first) | $175.93 | $7,769.02 |
| HIFO (highest cost first) | $0.00 | $4,813.49 |

## Key design decisions
| Decision | Why | Trade-off |
|---|---|---|
| All calculation runs in the browser | Trade history is sensitive, and none of it leaves your machine | Only the last result is saved, in your own browser |
| Matching method is user-selectable | Different methods produce different tax outcomes | More states to test |

## Stack
SvelteKit (Svelte 5) · TypeScript · Tailwind · shadcn · Docker

## Run locally
Requires Docker. No keys needed.
```bash
docker compose -f compose.dev.yml up --build
```
Open http://localhost:8081. Click **Try sample data**, or upload the sample exports in `web/static/samples/`.

The calculations have unit tests, which run on every push:
```bash
docker compose -f compose.dev.yml exec cgt_dev_web-service pnpm test
```

## What I'd improve next
- Support the new CGT rules for sales from 1 July 2027, when indexation replaces the 50% discount. The app doesn't give a net gain for those years yet.
