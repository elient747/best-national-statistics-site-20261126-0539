# NationAtlas — Every country, in numbers

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/elient747/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/elient747/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

A national statistics site that runs entirely from static files — no build step, no network requests, on desktop and on a phone. 16 countries, 13 indicators, 2015–2024, all real figures from World Bank Open Data.

## What it does

- **Overview** (`#/`): headline stats for 2024, a featured country (Indonesia) with a 10-year GDP chart, top-5 population and GDP bar charts, and "What changed in 2024" notes.
- **Countries** (`#/countries`): all 16 countries with live search and a region filter.
- **Country pages** (`#/country/IDN`): key stats, a trend chart for any of the 13 indicators, and a 10-year table. Missing data is shown honestly as "no value published" instead of being invented.
- **Compare** (`#/compare/IDN/VNM`): any two countries head to head — a dual line chart (with an "Indexed, 2015 = 100" mode so countries of very different size can be compared), a swap button, and a full 13-indicator table that marks the stronger side.
- **Rankings** (`#/rankings`): every country ranked by any indicator, with a top-10 bar chart and sort controls.
- **Sources** (`#/sources`): every indicator's World Bank code, coverage, and the method — including the two quirks in the data.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Or open `app/index.html` directly in a browser. The site is plain HTML/CSS/ES modules; charts are hand-drawn SVG.

## Data

All figures from World Bank Open Data (World Development Indicators, api.worldbank.org), retrieved 26 November 2026, stored in `app/data.js`. Population in millions, GDP in billions of current US$, rates in percent. `null` means the Bank published no value for that year.

## Entry

Built for the make.fun competition "Make the best national statistics site" (`best-national-statistics-site-20261126-0539`). `main.ts` hands the site in: it copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
