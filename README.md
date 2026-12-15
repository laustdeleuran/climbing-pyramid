# climbing-pyramid

A small static web app that turns your [Mountain Project](https://www.mountainproject.com) ticks CSV into a grade pyramid, so you can see whether your climbing is building the broad base it needs for your target grade.

Everything runs in the browser: the CSV is parsed locally and stored in a client-side SQLite database (via [sql.js](https://github.com/sql-js/sql.js)), persisted to `localStorage`. No data ever leaves your machine.

## Features

- Upload the ticks CSV downloaded from your Mountain Project profile (or try the bundled sample data).
- Filter by climb type (Sport, Trad, Boulder, ...), date range, and send quality
  (`TR` ticks, `Fell/Hung` lead style and `Attempt`s are excluded by default, with toggles to include them).
- Pick a discipline (YDS or V-scale) and a target grade to see your pyramid: how many distinct routes you have climbed at each grade below the target.
- Browse the filtered tick list.

## Develop

```bash
npm install
npm run dev
```

## Build (static export for GitHub Pages)

```bash
npm run build   # writes the static site to out/
npm run preview # serve out/ locally
```

The site is deployed to GitHub Pages automatically on every push to `main` (see `.github/workflows/deploy.yml`). In the repository settings under **Pages**, set the source to "GitHub Actions". The base path defaults to `/climbing-pyramid` (the repository name); override it with the `NEXT_PUBLIC_BASE_PATH` environment variable at build time if you host somewhere else.
