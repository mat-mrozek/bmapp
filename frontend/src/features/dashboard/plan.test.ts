/** The rules the dashboard draws by; scenarios of specs/dashboard/spec.md where named so. */
import { describe, expect, it } from 'vitest';
import { doneFor, planItems, planMeetings, progressOf, tasksFor, todayInWarsaw } from './plan';
import { daysBetween } from '../../i18n/shortDates';
import {
  AVAILABILITY,
  MEETING,
  PROBLEM,
  PROJECT_STATUS,
  PROPOSED,
  TASK,
  meeting,
} from './dashboardFixture';

const OTHER_TEAM = meeting({
  team_id: 'zdr',
  team: 'Zespół Danych i Raportowania',
  meeting_id: 'meeting-22',
  date: '2026-12-22',
  starts_at: '2026-12-22T09:00:00Z',
  host: 'ewa.nowak@example.com',
  host_display_name: 'Ewa Nowak',
  own_metrics: [
    { ...AVAILABILITY, id: 'm1', name: 'Czas generowania raportów', recorded: false },
    { ...AVAILABILITY, id: 'm2', name: 'Kompletność danych', recorded: false },
    { ...AVAILABILITY, id: 'm3', name: 'Liczba incydentów', recorded: false },
  ],
});

describe('which meeting rows are expanded', () => {
  it('Another meeting with tasks is expanded', () => {
    const { rows } = planMeetings([MEETING, OTHER_TEAM, PROPOSED]);

    expect(rows.map((row) => [row.shape, row.nearest])).toEqual([
      ['expanded', true],
      ['expanded', false],
      ['proposed', false],
    ]);
    expect(rows[1]?.tasks).toEqual([
      { kind: 'values', metrics: OTHER_TEAM.own_metrics },
      { kind: 'pulse' },
    ]);
  });

  it('Another meeting without tasks stays short', () => {
    const nothingToDo = meeting({
      meeting_id: 'meeting-28',
      date: '2026-12-28',
      own_metrics: [AVAILABILITY],
      pulse_answered: true,
    });

    const { rows } = planMeetings([MEETING, nothingToDo]);

    expect(rows[1]).toMatchObject({ shape: 'short', nearest: false, tasks: [], primary: null });
  });

  it('lists three meetings and counts the rest', () => {
    const plan = planMeetings([MEETING, OTHER_TEAM, PROPOSED, PROPOSED]);

    expect(plan.rows).toHaveLength(3);
    expect(plan.total).toBe(4);
  });
});

describe('the one filled action', () => {
  it('The first task is the filled action', () => {
    const { rows } = planMeetings([MEETING, OTHER_TEAM]);

    expect(rows.map((row) => row.primary)).toEqual(['task', null]);
    expect(rows[0]?.tasks).toEqual([{ kind: 'value', metric: PROJECT_STATUS }, { kind: 'pulse' }]);
  });

  it('Check readiness is filled when nothing is left', () => {
    const ready = meeting({
      own_metrics: [AVAILABILITY, { ...PROJECT_STATUS, recorded: true }],
      pulse_answered: true,
    });

    const { rows } = planMeetings([ready, PROPOSED]);

    expect(rows[0]).toMatchObject({ shape: 'expanded', primary: 'readiness', tasks: [] });
    expect(doneFor(ready)).toEqual({
      metrics: [AVAILABILITY, { ...PROJECT_STATUS, recorded: true }],
      pulse: true,
    });
  });

  it("is Start meeting on the meeting's day, whatever is left", () => {
    const { rows } = planMeetings([meeting({ today: true, date: '2026-12-16' })]);

    expect(rows[0]?.primary).toBe('start');
    expect(rows[0]?.tasks).toHaveLength(2);
  });

  it('is on no proposed row, even when it comes first', () => {
    const { rows } = planMeetings([PROPOSED, MEETING]);

    expect(rows.map((row) => [row.shape, row.nearest, row.primary])).toEqual([
      ['proposed', false, null],
      ['expanded', true, 'task'],
    ]);
  });
});

describe('the tasks of a meeting', () => {
  it('has none on a proposed date', () => {
    expect(tasksFor(PROPOSED)).toEqual([]);
  });
});

describe('the progress bar', () => {
  it('counts values and pulse answers together', () => {
    expect(progressOf(MEETING)).toBeCloseTo((100 * 2) / 11);
    expect(progressOf(PROPOSED)).toBe(0);
  });
});

describe('the assigned items', () => {
  it('lists all of five and has no link to more', () => {
    expect(planItems([PROBLEM, TASK])).toEqual({
      items: [PROBLEM, TASK],
      total: 2,
      allTeamId: null,
    });
  });

  it('lists five of six and leads to the team holding most', () => {
    const items = [
      { ...PROBLEM, id: '1', team_id: 'b' },
      { ...PROBLEM, id: '2', team_id: 'a' },
      { ...PROBLEM, id: '3', team_id: 'a' },
      { ...PROBLEM, id: '4', team_id: 'b' },
      { ...PROBLEM, id: '5', team_id: 'a' },
      { ...PROBLEM, id: '6', team_id: 'a' },
    ];

    const plan = planItems(items);

    expect(plan.items.map((item) => item.id)).toEqual(['1', '2', '3', '4', '5']);
    expect(plan).toMatchObject({ total: 6, allTeamId: 'a' });
  });
});

describe('dates', () => {
  it("reads today on the organization's clock", () => {
    // 23:30 UTC is already the next day in Warsaw.
    expect(todayInWarsaw(new Date('2026-12-16T23:30:00Z'))).toBe('2026-12-17');
  });

  it('counts calendar days', () => {
    expect(daysBetween('2026-12-16', '2026-12-21')).toBe(5);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2026-12-16', '2026-12-16')).toBe(0);
  });
});
