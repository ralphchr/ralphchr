# Asset sources and maintenance

## Design

The README keeps the section order of the earlier version, dressed as the portfolio at https://ralphchr.vercel.app/: its city with the RC mascot, violet sheets over a cyan plate, and striped title lettering that tears. The banner is noon in GitHub's light theme and night in dark. Everything is a linked or plain SVG with descriptive alt text, so GitHub needs no custom CSS.

The text in the pages is copied into `scripts/lib/pages.cjs`. It does not follow the site automatically: when something changes, edit it there.

## Lettering

Sedgwick Ave Display for headlines and Kalam (Regular and Bold) for everything else, the same faces as the site. Both are under the SIL Open Font License 1.1: Latin subsets are in `scripts/fonts/`, licences in `licenses/`. SVGs on GitHub cannot load fonts, so lettering is drawn as flat paths from `scripts/lib/font-outlines.json`. To regenerate that file:

```sh
pip install fonttools brotli
python scripts/extract-fonts.py
```

## Artwork

`rcverse/` was captured from the portfolio in December 2026:

- `day`, `night`, `phone-day` and `phone-night` are the site's city views without RC.
- `*-rc.webp` is a strip of RC rendered alone (eight poses, then two glitch frames), and `*-rc-still.webp` is the first pose. `scenes.json` says where each one sits in its view.
- `ink-rc.webp` and `ink-verse.webp` are the title stripes, recoloured here to the violet set.

The capture was a one-off and is not scripted. To replace a view, keep `scenes.json` in step.

## Icons

Trademarks belong to their owners.

- `stack/` holds the tool marks: [Simple Icons 16.0.0](https://github.com/simple-icons/simple-icons/tree/16.0.0), with the Adobe and Canva marks from [13.21.0](https://github.com/simple-icons/simple-icons/tree/13.21.0), CC0 (`licenses/simple-icons.txt`, `licenses/simple-icons-13.txt`). React Native shares the React mark; C++ GDExtension uses the C++ mark.
- `rcverse/icons.json` holds the contact icons. GitHub, Instagram, LinkedIn, Facebook and Discord are [Font Awesome Free](https://fontawesome.com/license/free) by Fonticons, Inc., CC BY 4.0. The email pictogram is the portfolio's own.
- The braces and message symbols on the project chips follow [Lucide](https://lucide.dev/) (ISC, `licenses/lucide.txt`); the other symbols are drawn in `pages.cjs`.
- `projects/` (beside `rcverse/`) holds pictures from an earlier README and is not displayed.

## Animation and accessibility

Motion is native SVG SMIL: the title tear and page misprint, RC's frame strip with his glitch frames, and the project row and tool tile that light in turn. Every image also has a still version for people who ask for reduced motion. Below 600px wide, the banner, intro, headings, project list, tool shelves, pursuits and contribution chart switch to phone layouts; the statistic cards and contact buttons use one size. The SVGs load no scripts, stylesheets or external files.

Do not put an SVG filter on the moving art: an outline filter behind RC held a heading to one frame a second in Chrome.

## Verified statistics

Cards show snapshot dates rather than claiming to be live.

- **GitHub:** counts come from the [public calendar](https://github.com/users/ralphchr/contributions). Totals cover the available calendar range, not a lifetime. Monday-Sunday weekly streaks are computed within that range, with a grace period for the unfinished week, so the longest streak can be cut off by the left edge. The card and the chart below it show the same last 31 days.
- **LeetCode:** public counts come through [LeetCode Stats Card](https://github.com/JacobLinCool/LeetCode-Stats-Card). Difficulty bars show the share of solved problems, not completion of the full problem set.
- **HackerRank:** track data comes from the [public badge endpoint](https://www.hackerrank.com/rest/hackers/ralphchr/badges) behind the [public profile](https://www.hackerrank.com/profile/ralphchr). The card shows the track count and solved counts for up to four tracks; ranks stay in the image description and the snapshot. Solved counts are not summed because tracks can overlap.
- **Monkeytype:** the [public profile](https://monkeytype.com/profile/ralphchr) is read through the [public API](https://api.monkeytype.com/docs) without a key. It shows 15s and 30s English personal bests with punctuation, numbers and lazy mode off, each with its accuracy, plus completed tests and typing time.

Collectors validate each response before replacing files in `data/`, and send only the public username. A failed fetch keeps the last valid snapshot. The HackerRank step may fail without blocking the others.

## Rebuilding

Node 20+ is enough; there are no npm packages.

- `scripts/lib/svg.cjs`: the shared drawing kit. A single line of text that does not fit its space fails the build.
- `scripts/lib/pages.cjs`: the banner and section pages.
- `scripts/lib/compact-stats.cjs`: the statistic cards and contribution chart. They embed no pictures, because the workflow commits them every 12 hours.

To refresh the data by hand, run `scripts/update-activity.py`, `update-leetcode.py`, `update-monkeytype.py` and `update-hackerrank.py`, then `node scripts/build-profile.cjs --stats-only`. The GitHub Actions workflow does the same at 03:17 and 15:17 UTC (11:17 in the morning and at night in Manila), on manual runs, and when the generator or workflow changes. Repository rules must allow bot commits.
