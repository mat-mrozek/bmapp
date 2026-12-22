/**
 * Sample data for the screenshot review: the team drawn in the BM-app Figma
 * file, so that a screenshot can be laid beside its Figma frame.
 *
 * Dates are relative to the day of the run: the next meeting is five days
 * ahead, as on the Figma dashboard ("in 5 days"), with six weekly meetings
 * behind it. Seven metrics, as on the Figma board: five of the team's own,
 * the RAG status of project PC-2026-07, which the leader owns and has not
 * recorded yet, and one of the product Portal klienta; two have a value at
 * the next meeting. Seeding is skipped when the team already exists, so the script
 * can be run again against the same database.
 */
import { expect, type APIRequestContext } from '@playwright/test';
import { ADMIN_EMAIL, devSignIn } from '../auth';
import { addDays, isoWeekday } from '../api';

export const TEAM_NAME = 'Zespół Platformy Cyfrowej';
export const LEADER = 'adam.walek@example.com';
const MEMBERS = ['ewa.nowak@example.com', 'jan.kowalski@example.com', 'ola.zielinska@example.com'];

type Metric = {
  name: string;
  unit: string;
  decimals: number;
  direction: 'higher_is_better' | 'lower_is_better';
  target: number;
  amberPct: number;
  group: 'Niezawodność' | 'Jakość i dostarczanie';
  owner: string;
  history: string[];
  /** The comment on the last held meeting's value. */
  comment?: string;
  next?: string;
};

const METRICS: Metric[] = [
  {
    name: 'Dostępność systemu',
    unit: '%',
    decimals: 2,
    direction: 'higher_is_better',
    target: 99.5,
    amberPct: 5,
    group: 'Niezawodność',
    owner: LEADER,
    history: ['99.9', '99.7', '99.2', '99.6', '99.8', '99.4'],
    comment: 'Restart klastra 05.12, 40 min',
    next: '99.7',
  },
  {
    name: 'Czas obsługi zgłoszeń',
    unit: 'h',
    decimals: 1,
    direction: 'lower_is_better',
    target: 8,
    amberPct: 25,
    group: 'Niezawodność',
    owner: 'ewa.nowak@example.com',
    history: ['6.5', '7.2', '9.8', '11.4', '7.9', '6.1'],
  },
  {
    name: 'Otwarte błędy krytyczne',
    unit: 'szt.',
    decimals: 0,
    direction: 'lower_is_better',
    target: 2,
    amberPct: 25,
    group: 'Niezawodność',
    owner: 'jan.kowalski@example.com',
    history: ['1', '3', '4', '2', '1', '0'],
  },
  {
    name: 'Pokrycie testami',
    unit: '%',
    decimals: 1,
    direction: 'higher_is_better',
    target: 80,
    amberPct: 5,
    group: 'Jakość i dostarczanie',
    owner: 'jan.kowalski@example.com',
    history: ['74.0', '76.5', '78.1', '79.4', '81.2', '82.0'],
  },
  {
    name: 'Wdrożenia na produkcję',
    unit: 'szt.',
    decimals: 0,
    direction: 'higher_is_better',
    target: 3,
    amberPct: 25,
    group: 'Jakość i dostarczanie',
    owner: 'ola.zielinska@example.com',
    history: ['2', '3', '1', '4', '3', '5'],
    next: '2',
  },
];

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Seeds the sample team unless it exists, and returns its id. */
export async function seedSampleTeam(request: APIRequestContext): Promise<string> {
  const token = await devSignIn(request, ADMIN_EMAIL);
  const headers = { Authorization: `Bearer ${token}` };
  async function call<T>(
    method: 'get' | 'post' | 'put' | 'patch',
    path: string,
    data?: unknown,
  ): Promise<T> {
    const response = await request[method](`/api${path}`, { headers, data });
    expect(response.ok(), `${method.toUpperCase()} ${path}: ${await response.text()}`).toBe(true);
    const text = await response.text();
    return (text ? JSON.parse(text) : null) as T;
  }

  const existing = (await call<{ id: string; name: string }[]>('get', '/teams')).find(
    (team) => team.name === TEAM_NAME,
  );
  if (existing) return existing.id;

  const { id: teamId } = await call<{ id: string }>('post', '/teams', {
    name: TEAM_NAME,
    leader_email: LEADER,
  });
  for (const email of MEMBERS) await call('post', `/teams/${teamId}/members`, { email });
  // Development sign-in accepts only recorded employees, so the team comes
  // first; then everyone signs in once and chooses the suite's password.
  for (const email of [LEADER, ...MEMBERS]) await devSignIn(request, email);

  const nextMeeting = addDays(today(), 5);
  await call('put', `/teams/${teamId}/schedule`, {
    weekday: isoWeekday(nextMeeting),
    time: '09:30',
  });

  const team = await call<{ members: { employee_id: string; email: string }[] }>(
    'get',
    `/teams/${teamId}`,
  );
  const employee = (email: string) =>
    team.members.find((member) => member.email === email)?.employee_id;

  const groups: Record<string, string> = {};
  for (const name of ['Niezawodność', 'Jakość i dostarczanie', 'Projekty i produkty']) {
    groups[name] = (
      await call<{ id: string }>('post', `/teams/${teamId}/metric-groups`, { name })
    ).id;
  }

  const metricIds: string[] = [];
  for (const metric of METRICS) {
    const { id } = await call<{ id: string }>('post', `/teams/${teamId}/metrics`, {
      name: metric.name,
      unit: metric.unit,
      decimals: metric.decimals,
      direction: metric.direction,
      group_id: groups[metric.group],
      owner_employee_id: employee(metric.owner),
    });
    metricIds.push(id);
    await call('post', `/teams/${teamId}/metrics/${id}/thresholds`, {
      effective_from: addDays(today(), -120),
      reason: 'Próg startowy',
      target_value: String(metric.target),
      green_pct: '0',
      amber_pct: String(metric.amberPct),
    });
  }

  const project = await call<{ id: string }>('post', `/teams/${teamId}/projects`, {
    code: 'PC-2026-07',
    name: 'Portal klienta – wdrożenie',
    manager_email: LEADER,
    start_date: addDays(today(), -60),
    end_date: addDays(today(), 120),
  });
  const ragType = (await call<{ id: string; name: string }[]>('get', '/metric-types')).find(
    (type) => type.name === 'RAG Status',
  );
  expect(ragType, 'the standard RAG Status type').toBeTruthy();
  const { id: ragMetric } = await call<{ id: string }>('post', `/teams/${teamId}/metrics`, {
    metric_type_id: ragType?.id,
    name: 'Status projektu',
    project_id: project.id,
    group_id: groups['Projekty i produkty'],
    owner_employee_id: employee(LEADER),
    hidden: false,
  });
  const product = await call<{ id: string }>('post', `/teams/${teamId}/products`, {
    name: 'Portal klienta',
    owner_email: 'ola.zielinska@example.com',
  });
  await call('post', `/teams/${teamId}/metrics`, {
    name: 'Zgłoszenia od klientów',
    unit: 'szt.',
    decimals: 0,
    direction: 'lower_is_better',
    product_id: product.id,
    group_id: groups['Projekty i produkty'],
    owner_employee_id: employee('ewa.nowak@example.com'),
    hidden: false,
  });

  // Six weekly meetings behind the next one; their values are corrections
  // by the administrator, since a past meeting can no longer be edited.
  let lastHeld = '';
  for (let week = 6; week >= 1; week--) {
    const { id: meetingId } = await call<{ id: string }>('post', `/teams/${teamId}/meetings`, {
      date: addDays(nextMeeting, -7 * week),
      time: '09:30',
    });
    for (const [index, metric] of METRICS.entries()) {
      await call('put', `/teams/${teamId}/meetings/${meetingId}/values/${metricIds[index]}`, {
        value: metric.history[6 - week],
        manual_status: null,
        comment: week === 1 ? (metric.comment ?? null) : null,
        reason: 'Dane przykładowe',
      });
    }
    await call('put', `/teams/${teamId}/meetings/${meetingId}/values/${ragMetric}`, {
      value: null,
      manual_status: null,
      rag: week > 2 ? 'green' : 'amber',
      comment: week > 2 ? null : 'Opóźnienie dostawcy o 2 tygodnie',
      reason: 'Dane przykładowe',
    });
    lastHeld = meetingId;
  }

  const { id: next } = await call<{ id: string }>('post', `/teams/${teamId}/meetings`, {
    date: nextMeeting,
    time: '09:30',
  });
  // The leader hosts it, as drawn ("Prowadzisz").
  await call('patch', `/teams/${teamId}/meetings/${next}`, {
    host_employee_id: employee(LEADER),
  });
  for (const [index, metric] of METRICS.entries()) {
    if (metric.next === undefined) continue;
    await call('put', `/teams/${teamId}/meetings/${next}/values/${metricIds[index]}`, {
      value: metric.next,
      manual_status: null,
      comment: null,
    });
  }

  // Everyone answered at the last held meeting, the one the board is drawn on.
  const ratings = [4, 3, 3, 4];
  for (const [index, email] of [LEADER, ...MEMBERS].entries()) {
    const own = { Authorization: `Bearer ${await devSignIn(request, email)}` };
    const answer = await request.put(`/api/teams/${teamId}/meetings/${lastHeld}/pulse/me`, {
      headers: own,
      data: { rating: ratings[index], positive: '', negative: '', better: '' },
    });
    expect(answer.ok(), await answer.text()).toBe(true);
  }

  const problems = [
    {
      summary: 'Spadek dostępności 17.11',
      reason: 'Awaria bazy danych',
      solution: 'Replikacja i monitoring bazy',
      stage: 'check',
      who: LEADER,
      due: -3,
      metric: 0,
    },
    {
      summary: 'Długi czas obsługi zgłoszeń w weekendy',
      reason: 'Brak dyżuru w sobotę',
      solution: 'Grafik dyżurów weekendowych',
      stage: 'do',
      who: 'ewa.nowak@example.com',
      due: 1,
      metric: 1,
    },
    {
      summary: 'Powtarzające się błędy krytyczne po wdrożeniach',
      reason: 'Brak testów regresji',
      solution: 'Automatyczne testy regresji przed wdrożeniem',
      stage: 'plan',
      who: 'jan.kowalski@example.com',
      due: 25,
      metric: 2,
    },
  ];
  const problemIds: string[] = [];
  for (const problem of problems) {
    const { id } = await call<{ id: string }>('post', `/teams/${teamId}/problems`, {
      summary: problem.summary,
      reason: problem.reason,
      solution: problem.solution,
      stage: problem.stage,
      responsible_employee_id: employee(problem.who),
      due_on: addDays(today(), problem.due),
      metric_id: metricIds[problem.metric],
    });
    problemIds.push(id);
  }

  const tasks = [
    {
      summary: 'Przygotować grafik dyżurów na styczeń',
      details: 'Uzgodnić z kadrami',
      stage: 'do',
      who: 'ewa.nowak@example.com',
      due: -2,
      problem: 1,
    },
    {
      summary: 'Dodać testy regresji do pipeline',
      details: 'Najpierw moduł płatności',
      stage: 'plan',
      who: 'jan.kowalski@example.com',
      due: 20,
      problem: 2,
    },
    {
      summary: 'Spisać instrukcję wdrożenia',
      details: '',
      stage: 'not_started',
      who: LEADER,
      due: 30,
      problem: null,
    },
  ];
  for (const task of tasks) {
    await call('post', `/teams/${teamId}/tasks`, {
      summary: task.summary,
      details: task.details,
      stage: task.stage,
      responsible_employee_id: employee(task.who),
      due_on: addDays(today(), task.due),
      problem_id: task.problem === null ? null : problemIds[task.problem],
    });
  }

  // Two closed ones, for the archive the board's tab counts.
  for (const summary of ['Nieudane kopie zapasowe', 'Wolne logowanie do portalu']) {
    await call('post', `/teams/${teamId}/problems`, {
      summary,
      reason: '',
      solution: '',
      stage: 'act',
      responsible_employee_id: employee(LEADER),
      due_on: null,
      metric_id: null,
    });
  }

  return teamId;
}
