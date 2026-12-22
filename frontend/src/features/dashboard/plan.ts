/**
 * What the dashboard draws, decided from the summary in one place (design
 * decision 2 of redesign-dashboard): which meetings are listed, which of them
 * are expanded, the viewer's tasks for each, the one filled action, and which
 * assigned items are listed.
 *
 * Pure functions over the summary, so the rules the reviewer asks about are
 * stated, and tested, once; the components only draw what they are given.
 */
import type { AssignedItem, DashboardMeeting, OwnMetric } from '../../api/dashboard';

/** How many meetings and how many assigned items the dashboard lists. */
export const MEETING_LIMIT = 3;
export const ITEM_LIMIT = 5;

/** Something the viewer still has to do before a meeting. */
export type ViewerTask =
  | { kind: 'value'; metric: OwnMetric }
  | { kind: 'values'; metrics: OwnMetric[] }
  | { kind: 'pulse' };

/** The one filled action of the page, which sits on the nearest opened meeting. */
export type PrimaryAction = 'start' | 'task' | 'readiness';

export interface PlannedMeeting {
  meeting: DashboardMeeting;
  /**
   * `expanded`: progress, the viewer's tasks and the actions; `short`: an
   * opened meeting with nothing for the viewer to do and "Open board" only;
   * `proposed`: a date the schedule proposes, with "Open meeting".
   */
  shape: 'expanded' | 'short' | 'proposed';
  /** The first opened meeting listed: the only row with "Check readiness". */
  nearest: boolean;
  tasks: ViewerTask[];
  /** Set on the nearest meeting only: which of its actions is filled. */
  primary: PrimaryAction | null;
}

export interface MeetingPlan {
  rows: PlannedMeeting[];
  /** How many meetings there are in all, for the link to the rest. */
  total: number;
}

/** The viewer's tasks for an opened meeting: missing values first, then the pulse check. */
export function tasksFor(meeting: DashboardMeeting): ViewerTask[] {
  if (meeting.meeting_id === null) return [];
  const missing = meeting.own_metrics.filter((metric) => !metric.recorded);
  const tasks: ViewerTask[] = [];
  const [only] = missing;
  if (missing.length === 1 && only) tasks.push({ kind: 'value', metric: only });
  if (missing.length > 1) tasks.push({ kind: 'values', metrics: missing });
  if (!meeting.pulse_answered) tasks.push({ kind: 'pulse' });
  return tasks;
}

export function planMeetings(meetings: DashboardMeeting[]): MeetingPlan {
  const listed = meetings.slice(0, MEETING_LIMIT);
  const nearest = listed.find((meeting) => meeting.meeting_id !== null);
  const rows = listed.map((meeting): PlannedMeeting => {
    if (meeting.meeting_id === null) {
      return { meeting, shape: 'proposed', nearest: false, tasks: [], primary: null };
    }
    const tasks = tasksFor(meeting);
    const isNearest = meeting === nearest;
    let primary: PrimaryAction | null = null;
    if (isNearest) primary = meeting.today ? 'start' : tasks.length > 0 ? 'task' : 'readiness';
    return {
      meeting,
      shape: isNearest || tasks.length > 0 ? 'expanded' : 'short',
      nearest: isNearest,
      tasks,
      primary,
    };
  });
  return { rows, total: meetings.length };
}

/** What the viewer has already done for a meeting: the values they recorded, and the pulse check. */
export function doneFor(meeting: DashboardMeeting): { metrics: OwnMetric[]; pulse: boolean } {
  return {
    metrics: meeting.own_metrics.filter((metric) => metric.recorded),
    pulse: meeting.pulse_answered,
  };
}

/** A meeting's values and pulse answers as one share, for its progress bar. */
export function progressOf(meeting: DashboardMeeting): number {
  const of = (meeting.total ?? 0) + (meeting.members ?? 0);
  if (of === 0) return 0;
  return (100 * ((meeting.recorded ?? 0) + (meeting.pulse_answers ?? 0))) / of;
}

export interface ItemPlan {
  items: AssignedItem[];
  total: number;
  /** Where "All my items" leads: the team holding most of them; none when all are listed. */
  allTeamId: string | null;
}

export function planItems(items: AssignedItem[]): ItemPlan {
  if (items.length <= ITEM_LIMIT) return { items, total: items.length, allTeamId: null };
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.team_id, (counts.get(item.team_id) ?? 0) + 1);
  // Ties go to the team whose item comes first, which is the soonest due.
  let allTeamId = items[0]?.team_id ?? null;
  for (const [teamId, count] of counts) {
    if (count > (counts.get(allTeamId ?? '') ?? 0)) allTeamId = teamId;
  }
  return { items: items.slice(0, ITEM_LIMIT), total: items.length, allTeamId };
}

/** Today's calendar date on the organization's clock, as the server decides "today". */
export function todayInWarsaw(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(now);
}

/** How many calendar days `date` is after `today`; both ISO calendar dates. */
export function daysBetween(today: string, date: string): number {
  return Math.round(
    (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000,
  );
}
