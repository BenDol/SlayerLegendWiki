# Content update plan

Started 2026-12-13. Calendar: [`schedule.json`](schedule.json). Status: `npm run content:status`.

## Why this exists

AdSense rejected slayerlegend.wiki four times for "Low value content". Every technical gate passes
(see `adsense-rejection-audit-2026-09-14.md` and `adsense-approval-plan-2026-09-14.md`). The fourth
notice (seen 2026-10-09) names site-level signals instead: "ongoing curation and structural
maintenance", authentic information, and a consistent presence. The git history matches that
reading: almost all prose landed in three bulk drops (2026-08-16, 2026-08-28, 2026-09-14), and
there was no content commit at all between 2026-09-14 and 2026-12-13.

So the goal is a steady, visible record of real improvements, made on a fixed rhythm, until the
next review.

## The rhythm

- **One cycle every 14 days.** Each cycle has a theme and a focus list in `schedule.json`.
- **A cycle is 3 to 10 pages** with a real change on each. Smaller and more often beats one big drop.
- **Spread it out when you can.** Two or three commits over the cycle's week read as active
  maintenance; one commit a fortnight still counts.
- **Keep at least two cycles planned ahead.** The status script warns when fewer remain.

## What counts as an update

Each change must leave the page more correct or more useful for a player. Good sources, best first:

1. **First-hand play.** Your own observations, numbers and screenshots. This is the strongest
   "authentic" signal there is, and the one only the owner can supply.
2. **The game's own data** in `public/data` and the unpacked client under `external/`. Check how
   the site's components read a field before trusting what it means (several files are
   placeholders: `formulas.json`, `drop-tables.json`, `classes.json`, `companions.json`).
3. **Game updates.** When a new client version ships, re-extract and update every affected page.
   This takes priority over the calendar's theme.
4. **Player questions.** Questions from Discord, comments and search queries (Search Console >
   Performance > Queries) that a page does not answer yet.

Kinds of change, roughly by value: new guide or section > corrected fact > new table from verified
data > clearer explanation of an existing mechanic > images and layout > wording.

**What does not count:** bumping `date:` without a content change, synonym rewrites, shuffling
paragraphs. The sitemap's `lastmod` comes from `date:`, and Google stops trusting `lastmod` on
sites where it moves without the page changing. Only bump `date:` on pages whose content
actually changed in the cycle.

**Never publish a number you could not verify.** When the data and the page disagree and nothing
settles which is right, put it in the cycle's focus list as an in-game check instead of picking one.

## Per-cycle checklist

1. `npm run content:status` - see the cycle that is due and its focus list.
2. Work from a branch or worktree, never directly on `main`.
3. Make the edits. Set `date:` to today on each page that changed (format `YYYY-MM-DD`).
   Do not hand-edit the generated `stages/stages-*.md` pages; change
   `scripts/stage-pages.config.json` and run `npm run build:stage-pages` instead.
4. `npm run build:search`.
5. Run the content tests:
   `npx vitest run tests/content-integrity.test.js tests/content-frontmatter.test.js tests/content-cycle-status.test.js`.
6. In `schedule.json`: set the cycle to `"status": "done"`, add `"completed"`, a `"summary"` and
   the `"pages"` list. Add a new planned cycle at the end so two or more stay planned.
7. Commit with a message that says what changed for the reader (e.g.
   "content: add recommended levels to the promotions table").
8. Push `main`. Every push deploys, which also re-renders the crawler HTML.

If a cycle has to be skipped, set `"status": "skipped"` rather than deleting it, so the record stays honest.

## Backlog

Ideas not yet assigned to a cycle. Move items into `schedule.json` when you plan a cycle.

- **Recent updates page.** A public page listing what changed and when, generated from this
  calendar or from git history. It shows curation to readers and reviewers.
  This is a code task: a new route plus prerender support.
- **Guides section.** `/guides` has an index page but no guides. Owner-written walkthroughs
  (first week, first promotion wall, a farming loadout that works) fill it best.
- **Andy's guide** (`andy/`): only the Overview and Introduction are on the wiki. If Andy agrees,
  bring over further sections in his words, credited to him.
- **Getting Started pages** (bulk-written 2026-08-16): re-read with a new player's eyes and add
  screenshots of the actual screens.
- **Resources pages** (`resources/gold`, `materials`, `farming`): tie claims to `stages.json`
  numbers (gold and EXP per kill, idle rates) for chosen stages.
- **Class page:** `classes.json` is a placeholder; the page's 20 classes and awakening steps need
  an in-game source.
- **Stage pages:** `lastVerifiedStage` is 1376; extending verified rows is a large, high-value job.

## Reminders

`.claude/settings.json` runs `node scripts/content-cycle-status.mjs --hook` when a Claude Code
session starts in this repo. It shows a reminder when a cycle is due within
`remindDaysBefore` days or overdue, when nothing is planned, or when no page under
`public/content` has been committed for longer than `cadenceDays`. Otherwise it stays quiet and
only tells Claude when the next cycle is due.

## Cycle log

| Cycle | Done | Theme |
|-------|------|-------|
| 2026-12-a | 2026-12-13 | Accuracy pass: promotions, equipment and skills checked against the game data |
