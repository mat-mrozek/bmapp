/**
 * A dashboard summary to render tests against: the sample drawn in the BM-app
 * Figma file (frame 115:6997). Adam Walek leads Zespół Platformy Cyfrowej,
 * which meets on Mondays at 09:30; on Wednesday 16 December 2026 its meeting
 * of Monday 21 December is opened with two of seven values in, and the next
 * Monday is only proposed by the schedule. Adam owns the RAG status of
 * project PC-2026-07, still without a value, and has not answered the pulse
 * check.
 *
 * The teams, meetings and items agree with one another as the API's would.
 * Tests build the other states (meeting day, several teams, no team) from
 * these pieces.
 */
import type {
  AssignedItem,
  DashboardMeeting,
  DashboardSummary,
  DashboardTeam,
  OwnMetric,
} from '../../api/dashboard';

/** Wednesday 16 December 2026, 11:00 in Warsaw. */
export const NOW = new Date('2026-12-16T10:00:00Z');
export const TODAY = '2026-12-16';

export const VIEWER = 'adam.walek@example.com';

export const AVAILABILITY: OwnMetric = {
  id: 'metric-availability',
  name: 'Dostępność systemu',
  project_code: null,
  product_name: null,
  value_domain: 'number',
  recorded: true,
};

export const PROJECT_STATUS: OwnMetric = {
  id: 'metric-project-status',
  name: 'Status projektu',
  project_code: 'PC-2026-07',
  product_name: null,
  value_domain: 'rag',
  recorded: false,
};

export const TEAM: DashboardTeam = {
  id: 'zpc',
  name: 'Zespół Platformy Cyfrowej',
  initials: 'ZP',
  role: 'leader',
  schedule: { weekday: 1, start_time: '09:30' },
  next_meeting_at: '2026-12-21T08:30:00Z',
  members: 4,
  items: { not_started: 1, in_progress: 5, overdue: 0, closed: 2 },
};

/** The opened meeting in five days, hosted by the viewer. */
export const MEETING: DashboardMeeting = {
  team_id: 'zpc',
  team: 'Zespół Platformy Cyfrowej',
  meeting_id: 'meeting-21',
  date: '2026-12-21',
  start_time: '09:30',
  starts_at: '2026-12-21T08:30:00Z',
  today: false,
  host: VIEWER,
  host_display_name: 'Adam Walek',
  recorded: 2,
  total: 7,
  pulse_answered: false,
  pulse_answers: 0,
  members: 4,
  owing: 4,
  own_metrics: [AVAILABILITY, PROJECT_STATUS],
};

/** The Monday after, proposed by the schedule and not yet opened. */
export const PROPOSED: DashboardMeeting = {
  team_id: 'zpc',
  team: 'Zespół Platformy Cyfrowej',
  meeting_id: null,
  date: '2026-12-28',
  start_time: '09:30',
  starts_at: '2026-12-28T08:30:00Z',
  today: false,
  host: null,
  host_display_name: null,
  recorded: null,
  total: null,
  pulse_answered: false,
  pulse_answers: null,
  members: null,
  owing: null,
  own_metrics: [],
};

export const PROBLEM: AssignedItem = {
  id: 'problem-availability',
  kind: 'problem',
  summary: 'Spadek dostępności 17.11',
  team_id: 'zpc',
  team: 'Zespół Platformy Cyfrowej',
  stage: 'check',
  due_on: '2026-12-18',
  overdue: false,
  metric: { id: 'metric-availability', name: 'Dostępność systemu' },
  problem: null,
};

export const TASK: AssignedItem = {
  id: 'task-runbook',
  kind: 'task',
  summary: 'Spisać instrukcję wdrożenia',
  team_id: 'zpc',
  team: 'Zespół Platformy Cyfrowej',
  stage: 'not_started',
  due_on: '2027-01-20',
  overdue: false,
  metric: null,
  problem: null,
};

export function dashboardSummary(overrides: Partial<DashboardSummary> = {}): DashboardSummary {
  return {
    current_user: { email: VIEWER, display_name: 'Adam Walek', initials: 'AW' },
    declarations: {
      mission: {
        en: 'We are here to change the energy sector for the better',
        pl: 'Jesteśmy po to, aby zmieniać energetykę na lepsze',
      },
      vision: {
        en: 'We create solutions for the energy sector of the future',
        pl: 'Tworzymy rozwiązania dla energetyki przyszłości',
      },
      values: [
        { name: { en: 'Effectiveness', pl: 'Skuteczność' } },
        { name: { en: 'Innovation', pl: 'Innowacyjność' } },
        { name: { en: 'Passion', pl: 'Pasja' } },
        { name: { en: 'Collaboration', pl: 'Współdziałanie' } },
      ],
      goals: [
        {
          year: 2030,
          items: [
            { en: 'TTM ≤ 3 months', pl: 'TTM ≤ 3 miesiące' },
            { en: 'NPS 50+', pl: 'NPS 50+' },
            { en: 'eNPS 35+', pl: 'eNPS 35+' },
          ],
        },
      ],
    },
    teams: [TEAM],
    meetings: [MEETING, PROPOSED],
    assigned_items: [PROBLEM, TASK],
    ...overrides,
  };
}

/** A meeting built from `MEETING` with some fields changed. */
export function meeting(change: Partial<DashboardMeeting>): DashboardMeeting {
  return { ...MEETING, ...change };
}
