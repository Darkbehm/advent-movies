# CineAdviento

A Spanish-language Christmas movie calendar with 24 movies and Honduran snacks.

## Development

Use Node.js 24 and pnpm 12 (`npm install -g pnpm@12.26.0`).

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

Deploy the generated `dist/` directory to a static host. No API key is needed.

Edit movies in `data/movies.ts`. Each entry includes its December day, title,
description, snack, trailer URL, and poster URL.

The calendar follows the visitor's local date and unlocks days during December.
The displayed year updates automatically. Reveals are stored per year, day, and
movie; earlier calendars do not reveal replacement movies. If browser storage is
blocked, the calendar still works for the current session.
