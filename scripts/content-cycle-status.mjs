/**
 * Content update cycle status.
 *
 * Reads the content calendar (.claude/content-updates/schedule.json) and the git
 * history of public/content, and reports whether a content update cycle is due.
 * The plan behind the calendar is .claude/content-updates/PLAN.md.
 *
 * Usage:
 *   node scripts/content-cycle-status.mjs            human-readable report
 *   node scripts/content-cycle-status.mjs --hook     JSON for a Claude Code SessionStart hook
 *   node scripts/content-cycle-status.mjs --today=2027-01-02   evaluate as of another day
 *
 * In --hook mode the script never fails the session: any error degrades to a
 * short note and exit code 0.
 */

import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SCHEDULE_PATH = path.join(ROOT, '.claude', 'content-updates', 'schedule.json');
const PLAN_REL = '.claude/content-updates/PLAN.md';
const SCHEDULE_REL = '.claude/content-updates/schedule.json';
const CONTENT_DIR_REL = 'public/content';

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_CADENCE_DAYS = 14;
const DEFAULT_REMIND_DAYS_BEFORE = 2;
/** Fewer planned cycles than this and the report asks for the calendar to be extended. */
const MIN_PLANNED_CYCLES = 2;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const STATE = Object.freeze({
  OVERDUE: 'overdue',
  DUE: 'due',
  UPCOMING: 'upcoming',
  EMPTY: 'empty',
});

/** Local calendar date as YYYY-MM-DD (the cycle dates are calendar days, not UTC instants). */
export function localIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Whole days from `from` to `to` (both YYYY-MM-DD); negative when `to` is earlier. */
export function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/**
 * Validate the calendar shape. Returns a list of problems; empty means valid.
 * Kept strict so a hand edit that breaks the file is caught by the test suite
 * rather than silently muting the reminder.
 */
export function validateSchedule(schedule) {
  const problems = [];
  if (!schedule || typeof schedule !== 'object') return ['schedule is not an object'];
  if (!Array.isArray(schedule.cycles)) return ['schedule.cycles must be an array'];
  const ids = new Set();
  schedule.cycles.forEach((cycle, i) => {
    const where = `cycles[${i}]${cycle?.id ? ` (${cycle.id})` : ''}`;
    if (!cycle?.id) problems.push(`${where}: missing id`);
    else if (ids.has(cycle.id)) problems.push(`${where}: duplicate id`);
    else ids.add(cycle.id);
    if (!ISO_DATE.test(cycle?.due ?? '')) problems.push(`${where}: due must be YYYY-MM-DD`);
    if (!['planned', 'done', 'skipped'].includes(cycle?.status)) {
      problems.push(`${where}: status must be planned, done or skipped`);
    }
    if (cycle?.status === 'done' && !ISO_DATE.test(cycle?.completed ?? '')) {
      problems.push(`${where}: a done cycle needs completed: YYYY-MM-DD`);
    }
    if (!cycle?.theme) problems.push(`${where}: missing theme`);
  });
  return problems;
}

/**
 * Pure evaluation of the calendar as of `today`.
 * @param {object} schedule parsed schedule.json
 * @param {{ today: string, lastContentCommit?: string|null }} context
 */
export function evaluateSchedule(schedule, { today, lastContentCommit = null }) {
  const cadenceDays = schedule.cadenceDays ?? DEFAULT_CADENCE_DAYS;
  const remindDaysBefore = schedule.remindDaysBefore ?? DEFAULT_REMIND_DAYS_BEFORE;
  const open = schedule.cycles
    .filter((c) => c.status === 'planned')
    .sort((a, b) => a.due.localeCompare(b.due));
  const done = schedule.cycles
    .filter((c) => c.status === 'done')
    .sort((a, b) => a.completed.localeCompare(b.completed));

  const next = open[0] ?? null;
  const daysUntilDue = next ? daysBetween(today, next.due) : null;
  let state = STATE.EMPTY;
  if (next) {
    if (daysUntilDue < 0) state = STATE.OVERDUE;
    else if (daysUntilDue <= remindDaysBefore) state = STATE.DUE;
    else state = STATE.UPCOMING;
  }

  const daysSinceContentCommit = lastContentCommit ? daysBetween(lastContentCommit, today) : null;
  // Content can go quiet even while the calendar looks fine (e.g. cycles marked
  // done without a content commit); flag that independently of the calendar.
  const contentStale = daysSinceContentCommit !== null && daysSinceContentCommit > cadenceDays;

  return {
    today,
    state,
    next,
    daysUntilDue,
    overdueCycles: open.filter((c) => c.due < today),
    plannedCount: open.length,
    needsMorePlanning: open.length < MIN_PLANNED_CYCLES,
    lastDone: done[done.length - 1] ?? null,
    lastContentCommit,
    daysSinceContentCommit,
    contentStale,
    cadenceDays,
  };
}

/** Date (YYYY-MM-DD, committer date) of the newest commit touching public/content, or null. */
export function lastContentCommitDate(cwd = ROOT) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', CONTENT_DIR_REL], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    }).trim();
    return ISO_DATE.test(out) ? out : null;
  } catch {
    return null;
  }
}

function describeNext(result) {
  const { next, daysUntilDue } = result;
  if (!next) return 'No content cycle is planned.';
  const when =
    daysUntilDue < 0
      ? `was due ${next.due} (${-daysUntilDue} day${daysUntilDue === -1 ? '' : 's'} ago)`
      : daysUntilDue === 0
        ? `is due today (${next.due})`
        : `is due ${next.due} (in ${daysUntilDue} day${daysUntilDue === 1 ? '' : 's'})`;
  return `Content cycle ${next.id} "${next.theme}" ${when}.`;
}

function describeContentAge(result) {
  if (result.daysSinceContentCommit === null) return null;
  return `Last commit touching ${CONTENT_DIR_REL}: ${result.lastContentCommit} (${result.daysSinceContentCommit} days ago).`;
}

/** Plain-text report for a human at the terminal. */
export function formatReport(result) {
  const lines = [`Content update cycle status - ${result.today}`, ''];
  lines.push(`State: ${result.state.toUpperCase()}`);
  lines.push(describeNext(result));
  if (result.next?.focus?.length) {
    lines.push('Planned focus:');
    for (const item of result.next.focus) lines.push(`  - ${item}`);
  }
  if (result.overdueCycles.length > 1) {
    lines.push(`${result.overdueCycles.length} planned cycles are past due: ${result.overdueCycles.map((c) => c.id).join(', ')}.`);
  }
  if (result.lastDone) lines.push(`Last completed cycle: ${result.lastDone.id} on ${result.lastDone.completed}.`);
  const age = describeContentAge(result);
  if (age) lines.push(age);
  if (result.contentStale) lines.push(`WARNING: no content commit for more than ${result.cadenceDays} days.`);
  if (result.needsMorePlanning) {
    lines.push(`Only ${result.plannedCount} planned cycle(s) left - extend ${SCHEDULE_REL}.`);
  }
  lines.push('', `Plan: ${PLAN_REL}`);
  return lines.join('\n');
}

/**
 * SessionStart hook payload. `additionalContext` goes to Claude every session so it
 * can raise the reminder; `systemMessage` is shown to the user only when action is
 * needed, so an on-schedule calendar stays quiet.
 */
export function formatHookOutput(result) {
  const needsAction =
    result.state === STATE.OVERDUE ||
    result.state === STATE.DUE ||
    result.state === STATE.EMPTY ||
    result.contentStale;

  const context = [`[Content update cycle] ${describeNext(result)}`];
  const age = describeContentAge(result);
  if (age) context.push(age);
  if (result.contentStale) context.push(`No content commit for more than ${result.cadenceDays} days.`);
  if (result.needsMorePlanning) context.push(`Fewer than ${MIN_PLANNED_CYCLES} cycles are planned; extend ${SCHEDULE_REL}.`);
  if (needsAction) {
    context.push(
      `ACTION: at the start of your first reply, remind the user that this content cycle needs doing ` +
        `(slayerlegend.wiki must show steady, genuine content updates for AdSense) and offer to start it. ` +
        `Follow ${PLAN_REL} (per-cycle checklist) and the cycle's focus list in ${SCHEDULE_REL}.`,
    );
  }

  const output = {
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context.join(' ') },
  };
  if (needsAction) {
    output.systemMessage = `Content update reminder: ${describeNext(result)} Run "npm run content:status" for details.`;
  }
  return output;
}

export function loadSchedule(file = SCHEDULE_PATH) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function parseArgs(argv) {
  const args = { hook: false, today: null };
  for (const arg of argv) {
    if (arg === '--hook') args.hook = true;
    else if (arg.startsWith('--today=')) args.today = arg.slice('--today='.length);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const today = args.today && ISO_DATE.test(args.today) ? args.today : localIsoDate();

  try {
    const schedule = loadSchedule();
    const problems = validateSchedule(schedule);
    if (problems.length) throw new Error(`invalid ${SCHEDULE_REL}: ${problems.join('; ')}`);
    const result = evaluateSchedule(schedule, { today, lastContentCommit: lastContentCommitDate() });
    if (args.hook) process.stdout.write(JSON.stringify(formatHookOutput(result)));
    else console.log(formatReport(result));
  } catch (error) {
    if (args.hook) {
      // Never break session start over the reminder; say why it is silent instead.
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: 'SessionStart',
            additionalContext: `[Content update cycle] Reminder unavailable: ${error.message}`,
          },
        }),
      );
      return;
    }
    console.error(`content-cycle-status: ${error.message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
