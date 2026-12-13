import { describe, it, expect } from 'vitest';
import {
  STATE,
  daysBetween,
  evaluateSchedule,
  formatHookOutput,
  formatReport,
  loadSchedule,
  validateSchedule,
} from '../scripts/content-cycle-status.mjs';

const cycle = (overrides) => ({ id: 'c', due: '2027-01-10', status: 'planned', theme: 'Theme', ...overrides });

const schedule = (cycles, extra = {}) => ({ cadenceDays: 14, remindDaysBefore: 2, cycles, ...extra });

describe('the committed content calendar', () => {
  // A hand edit that breaks the calendar would silently mute the session reminder.
  it('is valid', () => {
    expect(validateSchedule(loadSchedule())).toEqual([]);
  });

  it('keeps at least one cycle planned so the reminder has something to point at', () => {
    expect(loadSchedule().cycles.some((c) => c.status === 'planned')).toBe(true);
  });
});

describe('validateSchedule', () => {
  it('rejects duplicate ids, bad dates, unknown statuses and done cycles without a completion date', () => {
    const problems = validateSchedule(
      schedule([
        cycle({ id: 'a' }),
        cycle({ id: 'a' }),
        cycle({ id: 'b', due: '10/01/2027' }),
        cycle({ id: 'c', status: 'finished' }),
        cycle({ id: 'd', status: 'done' }),
      ]),
    );
    expect(problems).toEqual([
      'cycles[1] (a): duplicate id',
      'cycles[2] (b): due must be YYYY-MM-DD',
      'cycles[3] (c): status must be planned, done or skipped',
      'cycles[4] (d): a done cycle needs completed: YYYY-MM-DD',
    ]);
  });

  it('rejects a schedule without a cycles array', () => {
    expect(validateSchedule({})).toEqual(['schedule.cycles must be an array']);
  });
});

describe('daysBetween', () => {
  it('counts calendar days across a month and year boundary', () => {
    expect(daysBetween('2026-12-27', '2027-01-10')).toBe(14);
    expect(daysBetween('2027-01-10', '2026-12-27')).toBe(-14);
  });
});

describe('evaluateSchedule', () => {
  it('picks the earliest planned cycle regardless of file order', () => {
    const result = evaluateSchedule(
      schedule([cycle({ id: 'late', due: '2027-02-01' }), cycle({ id: 'early', due: '2027-01-10' })]),
      { today: '2026-12-20' },
    );
    expect(result.next.id).toBe('early');
    expect(result.state).toBe(STATE.UPCOMING);
    expect(result.daysUntilDue).toBe(21);
  });

  it('is DUE inside the reminder window and on the day itself', () => {
    const s = schedule([cycle({ due: '2027-01-10' })]);
    expect(evaluateSchedule(s, { today: '2027-01-07' }).state).toBe(STATE.UPCOMING);
    expect(evaluateSchedule(s, { today: '2027-01-08' }).state).toBe(STATE.DUE);
    expect(evaluateSchedule(s, { today: '2027-01-10' }).state).toBe(STATE.DUE);
  });

  it('is OVERDUE the day after and lists every missed cycle', () => {
    const result = evaluateSchedule(
      schedule([cycle({ id: 'a', due: '2027-01-10' }), cycle({ id: 'b', due: '2027-01-24' })]),
      { today: '2027-01-30' },
    );
    expect(result.state).toBe(STATE.OVERDUE);
    expect(result.overdueCycles.map((c) => c.id)).toEqual(['a', 'b']);
  });

  it('ignores done and skipped cycles and reports the latest completion', () => {
    const result = evaluateSchedule(
      schedule([
        cycle({ id: 'one', due: '2026-12-13', status: 'done', completed: '2026-12-13' }),
        cycle({ id: 'two', due: '2026-12-27', status: 'skipped' }),
        cycle({ id: 'three', due: '2027-01-10' }),
      ]),
      { today: '2026-12-30' },
    );
    expect(result.next.id).toBe('three');
    expect(result.lastDone.id).toBe('one');
  });

  it('is EMPTY when nothing is planned', () => {
    const result = evaluateSchedule(schedule([cycle({ status: 'done', completed: '2026-12-13' })]), {
      today: '2026-12-20',
    });
    expect(result.state).toBe(STATE.EMPTY);
    expect(result.needsMorePlanning).toBe(true);
  });

  it('flags stale content independently of the calendar', () => {
    const s = schedule([cycle({ due: '2027-03-01' })]);
    expect(evaluateSchedule(s, { today: '2027-01-01', lastContentCommit: '2026-12-20' }).contentStale).toBe(false);
    expect(evaluateSchedule(s, { today: '2027-01-01', lastContentCommit: '2026-12-01' }).contentStale).toBe(true);
    expect(evaluateSchedule(s, { today: '2027-01-01', lastContentCommit: null }).contentStale).toBe(false);
  });
});

describe('formatHookOutput', () => {
  const planned = [cycle({ id: 'next', due: '2027-01-10', theme: 'Companions' }), cycle({ id: 'after', due: '2027-01-24' })];

  it('stays quiet for the user when the next cycle is comfortably ahead', () => {
    const out = formatHookOutput(evaluateSchedule(schedule(planned), { today: '2027-01-01', lastContentCommit: '2026-12-28' }));
    expect(out.systemMessage).toBeUndefined();
    expect(out.hookSpecificOutput.hookEventName).toBe('SessionStart');
    expect(out.hookSpecificOutput.additionalContext).toContain('is due 2027-01-10 (in 9 days)');
    expect(out.hookSpecificOutput.additionalContext).not.toContain('ACTION');
  });

  it('tells both the user and Claude when a cycle is overdue', () => {
    const out = formatHookOutput(evaluateSchedule(schedule(planned), { today: '2027-01-12', lastContentCommit: '2026-12-28' }));
    expect(out.systemMessage).toContain('was due 2027-01-10 (2 days ago)');
    expect(out.hookSpecificOutput.additionalContext).toContain('ACTION');
  });

  it('is valid JSON-serialisable output', () => {
    const out = formatHookOutput(evaluateSchedule(schedule(planned), { today: '2027-01-10' }));
    expect(JSON.parse(JSON.stringify(out))).toEqual(out);
    expect(out.systemMessage).toContain('is due today (2027-01-10)');
  });
});

describe('formatReport', () => {
  it('lists the focus items of the next cycle', () => {
    const report = formatReport(
      evaluateSchedule(schedule([cycle({ focus: ['Rewrite Luna', 'Add Zeke table'] }), cycle({ id: 'x' })]), {
        today: '2027-01-01',
      }),
    );
    expect(report).toContain('State: UPCOMING');
    expect(report).toContain('  - Rewrite Luna');
  });
});
