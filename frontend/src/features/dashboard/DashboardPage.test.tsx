/**
 * The dashboard page: its sections, the meeting rows and their actions, the
 * assigned items and their menu, My teams, and what it does when the summary
 * does not arrive. One test per scenario of specs/dashboard/spec.md, named so;
 * the rules of which rows expand and which action is filled are in
 * plan.test.ts, the declarations strip in ds/local/DeclarationsStrip.test.tsx.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithLanguage } from '../../test/render';
import { AddressProbe } from '../../test/AddressProbe';
import { changeLanguage } from '../../i18n';
import { en } from '../../i18n/en';
import { pl } from '../../i18n/pl';
import type { Translations } from '../../i18n/en';
import type { DashboardSummary } from '../../api/dashboard';
import { DashboardPage } from './DashboardPage';
import {
  AVAILABILITY,
  MEETING,
  NOW,
  PROBLEM,
  PROJECT_STATUS,
  PROPOSED,
  TASK,
  TEAM,
  dashboardSummary,
  meeting,
} from './dashboardFixture';

const fetchMock = vi.fn();

/** Answer the summary with `summary`, and any other request with `other`. */
function serve(
  summary: DashboardSummary,
  other: (url: string, init?: RequestInit) => Response | undefined = () => undefined,
) {
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    const special = other(String(url), init);
    if (special) return Promise.resolve(special);
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => (String(url).endsWith('/dashboard') ? summary : {}),
    } as Response);
  });
}

beforeEach(() => {
  // A fixed clock decides "today" for "(za 5 dni)" and the date in the title;
  // shouldAdvanceTime keeps Testing Library's own waiting working.
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.setSystemTime(NOW);
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  serve(dashboardSummary());
});

afterEach(async () => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  window.localStorage.clear();
  await changeLanguage('en');
});

async function renderDashboard(language: 'en' | 'pl' = 'en') {
  const result = await renderWithLanguage(
    <>
      <DashboardPage />
      <AddressProbe />
    </>,
    language,
    { auth: { email: 'adam.walek@example.com' } },
  );
  const t = language === 'pl' ? pl : en;
  await screen.findByRole('region', { name: t.upcoming.heading });
  return result;
}

const upcoming = (t: Translations = en) => screen.getByRole('region', { name: t.upcoming.heading });
const assigned = (t: Translations = en) => screen.getByRole('region', { name: t.assigned.heading });
const myTeams = (t: Translations = en) => screen.getByRole('region', { name: t.teamRows.heading });
/** A meeting row, by the start of its accessible name. */
const row = (start: string) =>
  within(upcoming(pl))
    .getAllByRole('article')
    .find((node) => node.getAttribute('aria-label')?.startsWith(start))!;
const rows = (t: Translations = en) => within(upcoming(t)).queryAllByRole('article');
const address = () => screen.getByTestId('address');
const navigatedState = () => JSON.parse(screen.getByTestId('location-state').textContent!);
const FROM_DASHBOARD = { from: { screen: 'dashboard', path: '/' } };

describe('the title', () => {
  it('The viewer is greeted', async () => {
    await renderDashboard('pl');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dzień dobry, Adam');
    expect(screen.getByText('Środa, 16 grudnia 2026')).toBeInTheDocument();
  });
});

describe('the meeting rows', () => {
  it("Today's and the next meeting are listed", async () => {
    const today = meeting({ meeting_id: 'today', date: '2026-12-16', today: true });
    const next = meeting({
      meeting_id: 'next',
      date: '2026-12-23',
      host: null,
      host_display_name: null,
    });
    serve(dashboardSummary({ meetings: [today, next] }));

    await renderDashboard('pl');

    expect(rows(pl)).toHaveLength(2);
    expect(rows(pl)[0]).toHaveTextContent('śr. 16.12, 09:30 (dziś)');
    expect(rows(pl)[0]).toHaveTextContent(pl.upcoming.youHost);
    expect(rows(pl)[0]).toHaveTextContent('Wyniki 2 z 7 · Pulse Check 0 z 4');
    expect(rows(pl)[1]).toHaveTextContent('śr. 23.12, 09:30 (za 7 dni)');
  });

  it('A proposed date is listed as not yet opened', async () => {
    await renderDashboard('pl');

    const proposed = row('Zespół Platformy Cyfrowej, pon. 28.12');
    expect(proposed).toHaveTextContent(
      'pon. 28.12, 09:30 · termin z harmonogramu, jeszcze nieotwarte',
    );
    expect(within(proposed).queryByRole('progressbar')).not.toBeInTheDocument();
    expect(proposed).not.toHaveTextContent(/Prowadz/);
    expect(proposed).not.toHaveTextContent(/danych/);
  });

  it('Meetings of several teams are interleaved', async () => {
    const tuesday = meeting({
      team_id: 'b',
      team: 'Tuesday team',
      meeting_id: 'b1',
      date: '2026-12-22',
    });
    serve(dashboardSummary({ meetings: [MEETING, tuesday] }));

    await renderDashboard();

    expect(rows().map((node) => node.getAttribute('aria-label')?.split(',')[0])).toEqual([
      'Zespół Platformy Cyfrowej',
      'Tuesday team',
    ]);
  });

  it('At most three meetings are listed', async () => {
    const more = [1, 2, 3].map((week) =>
      meeting({
        meeting_id: `m${week}`,
        date: `2026-12-${21 + week}`,
        own_metrics: [],
        pulse_answered: true,
      }),
    );
    serve(dashboardSummary({ meetings: [MEETING, ...more, PROPOSED] }));

    await renderDashboard('pl');

    expect(rows(pl)).toHaveLength(3);
    const all = within(upcoming(pl)).getByRole('link', { name: 'Wszystkie spotkania · 5' });
    await userEvent.click(all);
    expect(address()).toHaveTextContent(/^\/my-meetings$/);
  });

  it('Three meetings need no link to more', async () => {
    const third = meeting({
      meeting_id: 'm3',
      date: '2026-12-22',
      own_metrics: [],
      pulse_answered: true,
    });
    serve(dashboardSummary({ meetings: [MEETING, third, PROPOSED] }));

    await renderDashboard('pl');

    expect(rows(pl)).toHaveLength(3);
    expect(
      within(upcoming(pl)).queryByRole('link', { name: /Wszystkie spotkania/ }),
    ).not.toBeInTheDocument();
  });

  it('Recording progress and the pulse check are stated in words', async () => {
    serve(
      dashboardSummary({
        meetings: [meeting({ recorded: 12, total: 14, pulse_answers: 4, members: 6 })],
      }),
    );

    await renderDashboard('pl');

    const nearest = rows(pl)[0]!;
    expect(nearest).toHaveTextContent('Wyniki 12 z 14 · Pulse Check 4 z 6');
    expect(within(nearest).getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      String(Math.round((100 * 16) / 20)),
    );
  });

  it('The people owing data are counted, not named', async () => {
    serve(dashboardSummary({ meetings: [meeting({ owing: 3 })] }));

    await renderDashboard('pl');

    expect(rows(pl)[0]).toHaveTextContent('3 osoby jeszcze nie przekazały danych');
  });

  it('Nothing is coming up', async () => {
    serve(dashboardSummary({ meetings: [] }));

    await renderDashboard();

    expect(within(upcoming()).getByText(en.upcoming.empty)).toBeInTheDocument();
    expect(rows()).toHaveLength(0);
  });

  it('Relative days are in brackets', async () => {
    serve(
      dashboardSummary({
        meetings: [
          meeting({ meeting_id: 'a', date: '2026-12-16', today: true }),
          meeting({ team_id: 'b', team: 'B', meeting_id: 'b', date: '2026-12-17' }),
          meeting({ team_id: 'c', team: 'C', meeting_id: 'c', date: '2026-12-21' }),
        ],
      }),
    );

    await renderDashboard('pl');

    expect(
      rows(pl).map((node) => /\((.*)\)/.exec(node.getAttribute('aria-label') ?? '')?.[1]),
    ).toEqual(['dziś', 'jutro', 'za 5 dni']);
  });
});

describe('the host', () => {
  it('The host sees their meeting marked', async () => {
    serve(dashboardSummary({ meetings: [meeting({ host: 'Adam.Walek@example.com' })] }));

    await renderDashboard('pl');

    expect(rows(pl)[0]).toHaveTextContent(pl.upcoming.youHost);
    expect(rows(pl)[0]).not.toHaveTextContent('Adam Walek');
  });

  it("Another member's meeting is not marked", async () => {
    serve(
      dashboardSummary({
        meetings: [meeting({ host: 'anna.nowak@example.com', host_display_name: 'Anna Nowak' })],
      }),
    );

    await renderDashboard();

    expect(rows()[0]).toHaveTextContent('Host: Anna Nowak');
    expect(rows()[0]).not.toHaveTextContent(en.upcoming.youHost);
  });
});

describe("the viewer's tasks", () => {
  const tasks = (t: Translations = en) =>
    within(upcoming(t)).getByRole('list', { name: t.tasks.label });

  it('A single missing value is named', async () => {
    await renderDashboard('pl');

    const [value] = within(tasks(pl)).getAllByRole('listitem');
    expect(value).toHaveTextContent('Wpisz status RAG');
    expect(value).toHaveTextContent('PC-2026-07 · Status projektu · jesteś właścicielem');
    await userEvent.click(within(value!).getByRole('link', { name: 'Wpisz wynik' }));
    expect(address()).toHaveTextContent('/teams/zpc?meeting=meeting-21&mode=record');
    expect(navigatedState()).toMatchObject(FROM_DASHBOARD);
  });

  // Requirement "Text is set in the design system's typefaces" (appearance):
  // a project's code is an identifier; a product's name is not.
  it('A project code is set in the code typeface', async () => {
    await renderDashboard('pl');

    const [value] = within(tasks(pl)).getAllByRole('listitem');
    const code = within(value!).getByText('PC-2026-07');
    expect(code).toHaveAttribute('data-identifier');
    expect(code).toHaveStyle({ fontFamily: 'var(--ds-fontFamilyCode)' });
    expect(within(value!).getByText(/Status projektu/)).not.toHaveAttribute('data-identifier');
  });

  it('Several missing values are one task', async () => {
    const owned = ['Czas generowania raportów', 'Kompletność danych', 'Liczba incydentów'].map(
      (name, index) => ({
        ...AVAILABILITY,
        id: `m${index}`,
        name,
        recorded: false,
      }),
    );
    serve(dashboardSummary({ meetings: [meeting({ own_metrics: owned })] }));

    await renderDashboard('pl');

    const [values] = within(tasks(pl)).getAllByRole('listitem');
    expect(values).toHaveTextContent('Wpisz 3 wyniki');
    expect(values).toHaveTextContent(
      'Czas generowania raportów, Kompletność danych i 1 więcej · jesteś właścicielem',
    );
    expect(within(values!).getByRole('link', { name: 'Wpisz wyniki' })).toHaveAttribute(
      'href',
      '/teams/zpc?meeting=meeting-21&mode=record',
    );
  });

  it('The pulse check is a task until answered', async () => {
    const { unmount } = await renderDashboard();

    await userEvent.click(within(tasks()).getByRole('link', { name: en.tasks.pulseAction }));
    expect(address()).toHaveTextContent('/teams/zpc?meeting=meeting-21&view=pulse&mode=answer');
    unmount();

    serve(dashboardSummary({ meetings: [meeting({ pulse_answered: true })] }));
    await renderDashboard();
    expect(within(tasks()).queryByText(en.tasks.pulse)).not.toBeInTheDocument();
  });

  it('The tasks are named for assistive technology', async () => {
    await renderDashboard('pl');

    expect(tasks(pl)).toHaveAccessibleName('Twoje zadania przed spotkaniem');
  });

  it("A task's action has no icon", async () => {
    await renderDashboard();

    const pulse = within(tasks()).getAllByRole('listitem')[1]!;
    expect(
      within(pulse).getByRole('link', { name: en.tasks.pulseAction }).querySelector('svg'),
    ).toBeNull();
    expect(pulse.querySelector('[data-testid="MonitorHeartRoundedIcon"]')).not.toBeNull();
  });
});

describe('the nearest meeting', () => {
  it('Everything from the viewer is ready', async () => {
    serve(
      dashboardSummary({
        meetings: [
          meeting({ own_metrics: [{ ...PROJECT_STATUS, recorded: true }], pulse_answered: true }),
          PROPOSED,
        ],
      }),
    );

    await renderDashboard('pl');

    const message = within(rows(pl)[0]!).getByRole('alert');
    expect(message).toHaveTextContent('Od Ciebie wszystko gotowe na spotkanie');
    expect(message).toHaveTextContent('Status RAG PC-2026-07 wpisany, Pulse Check wypełniony.');
  });

  it('The readiness of a coming meeting is checked', async () => {
    await renderDashboard();

    await userEvent.click(within(rows()[0]!).getByRole('link', { name: en.upcoming.readiness }));

    expect(address()).toHaveTextContent('/teams/zpc?meeting=meeting-21#readiness');
  });

  it('Every member is offered it', async () => {
    serve(
      dashboardSummary({
        teams: [{ ...TEAM, role: 'member' }],
        meetings: [meeting({ host: 'ewa@example.com' })],
      }),
    );

    await renderDashboard();

    expect(
      within(rows()[0]!).getByRole('link', { name: en.upcoming.readiness }),
    ).toBeInTheDocument();
  });

  it('A proposed row does not offer it', async () => {
    const later = meeting({ team_id: 'b', team: 'B', meeting_id: 'b', date: '2026-12-22' });
    serve(dashboardSummary({ meetings: [MEETING, later, PROPOSED] }));

    await renderDashboard();

    const [, second, proposed] = rows();
    expect(
      within(second!).queryByRole('link', { name: en.upcoming.readiness }),
    ).not.toBeInTheDocument();
    expect(
      within(proposed!).queryByRole('link', { name: en.upcoming.readiness }),
    ).not.toBeInTheDocument();
  });

  it('The board of a coming meeting is opened', async () => {
    await renderDashboard();

    await userEvent.click(within(rows()[0]!).getByRole('link', { name: en.upcoming.openBoard }));

    expect(address()).toHaveTextContent(/^\/teams\/zpc\?meeting=meeting-21$/);
  });
});

describe('starting a meeting', () => {
  const today = () => meeting({ date: '2026-12-16', today: true });

  it("Today's meeting can be started", async () => {
    serve(dashboardSummary({ meetings: [today()] }));
    await renderDashboard();

    await userEvent.click(within(rows()[0]!).getByRole('link', { name: en.upcoming.start }));

    expect(address()).toHaveTextContent(/^\/teams\/zpc\?meeting=meeting-21$/);
  });

  it('A later meeting cannot be started yet', async () => {
    await renderDashboard();

    expect(
      within(rows()[0]!).queryByRole('link', { name: en.upcoming.start }),
    ).not.toBeInTheDocument();
    expect(
      within(rows()[0]!).getByRole('link', { name: en.upcoming.openBoard }),
    ).toBeInTheDocument();
  });

  it("Start meeting is the row's default", async () => {
    serve(dashboardSummary({ meetings: [today()] }));
    await renderDashboard();

    const nearest = rows()[0]!;
    expect(within(nearest).getByRole('link', { name: en.upcoming.start })).toHaveClass(
      'MuiButton-contained',
    );
    for (const name of [en.tasks.recordOne, en.tasks.pulseAction, en.upcoming.readiness]) {
      expect(within(nearest).getByRole('link', { name })).toHaveClass('MuiButton-outlined');
    }
    expect(
      within(nearest).queryByRole('link', { name: en.upcoming.openBoard }),
    ).not.toBeInTheDocument();
    // One filled action on the page.
    expect(document.querySelectorAll('.MuiButton-contained')).toHaveLength(1);
  });

  it('Every action has an icon and keeps its caption', async () => {
    serve(dashboardSummary({ meetings: [today(), PROPOSED] }));
    await renderDashboard();

    for (const name of [en.upcoming.start, en.upcoming.readiness]) {
      const link = within(upcoming()).getByRole('link', { name });
      expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
    const open = within(upcoming()).getByRole('button', { name: en.upcoming.openMeeting });
    expect(open.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('A step of work is a link drawn as a button', async () => {
    serve(dashboardSummary({ meetings: [today()] }));
    await renderDashboard();

    for (const name of [en.tasks.recordOne, en.upcoming.start, en.upcoming.readiness]) {
      const link = within(upcoming()).getByRole('link', { name });
      expect(link.tagName).toBe('A');
      expect(link).toHaveClass('MuiButton-root');
    }
  });
});

describe('a proposed date', () => {
  it('Opening a proposed meeting', async () => {
    const opened: string[] = [];
    serve(dashboardSummary({ meetings: [PROPOSED] }), (url, init) => {
      if (url.endsWith('/teams/zpc/meetings') && init?.method === 'POST') {
        opened.push(String(init.body));
        // From now on the summary lists the opened meeting.
        serve(
          dashboardSummary({
            meetings: [meeting({ date: '2026-12-28', meeting_id: 'meeting-28' })],
          }),
        );
        return { ok: true, status: 201, json: async () => ({ id: 'meeting-28' }) } as Response;
      }
      return undefined;
    });
    await renderDashboard();

    await userEvent.click(
      within(upcoming()).getByRole('button', { name: en.upcoming.openMeeting }),
    );

    expect(JSON.parse(opened[0]!)).toEqual({ date: '2026-12-28', time: '09:30' });
    await waitFor(() => expect(within(upcoming()).getByRole('progressbar')).toBeInTheDocument());
    expect(address()).toHaveTextContent(/^\/$/);
  });

  it('Someone else opened it meanwhile', async () => {
    serve(dashboardSummary({ meetings: [PROPOSED] }), (url, init) =>
      url.endsWith('/teams/zpc/meetings') && init?.method === 'POST'
        ? ({
            ok: false,
            status: 409,
            json: async () => ({
              errors: [{ field: 'date', code: 'meeting_date.taken', message: 'taken' }],
            }),
          } as Response)
        : undefined,
    );
    await renderDashboard();
    const summaries = () =>
      fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/dashboard')).length;
    const before = summaries();

    await userEvent.click(
      within(upcoming()).getByRole('button', { name: en.upcoming.openMeeting }),
    );

    expect(await within(upcoming()).findByRole('alert')).toHaveTextContent(
      en.errors['meeting_date.taken'],
    );
    expect(address()).toHaveTextContent(/^\/$/);
    expect(summaries()).toBeGreaterThan(before);
  });
});

describe('the assigned items', () => {
  const items = () => within(assigned()).getAllByRole('listitem');

  it('Assigned items are shown in detail', async () => {
    await renderDashboard('pl');

    const [problem, task] = within(assigned(pl)).getAllByRole('listitem');
    expect(problem).toHaveTextContent('Spadek dostępności 17.11');
    expect(problem).toHaveTextContent('Problem · termin 18.12 · Dostępność systemu');
    expect(problem).toHaveTextContent('Check – weryfikacja');
    expect(task).toHaveTextContent('Spisać instrukcję wdrożenia');
    expect(
      within(screen.getByRole('region', { name: pl.assigned.heading })).getByText('2 pozycje'),
    ).toBeInTheDocument();
  });

  it('An overdue item is distinguished', async () => {
    serve(dashboardSummary({ assigned_items: [{ ...PROBLEM, overdue: true }, TASK] }));

    await renderDashboard();

    expect(items()[0]).toHaveTextContent(en.assigned.overdue);
    expect(items()[1]).not.toHaveTextContent(en.assigned.overdue);
  });

  it('An assigned item leads to its list', async () => {
    await renderDashboard();

    await userEvent.click(within(assigned()).getByRole('link', { name: TASK.summary }));

    expect(address()).toHaveTextContent('/teams/zpc#task-task-runbook');
    expect(navigatedState()).toMatchObject(FROM_DASHBOARD);
  });

  it("An assigned item's stage is shown, not operated", async () => {
    serve(dashboardSummary({ assigned_items: [{ ...TASK, stage: 'do' }] }));
    await renderDashboard();

    const stage = items()[0]!.querySelector('[data-stage="do"]')!;
    expect(stage).toHaveTextContent(en.pdca.do);
    await userEvent.click(stage);
    expect(
      fetchMock.mock.calls.some(
        ([, init]) => (init as RequestInit | undefined)?.method === 'PATCH',
      ),
    ).toBe(false);
  });

  it('At most five are listed', async () => {
    const six = [1, 2, 3, 4, 5, 6].map((n) => ({
      ...TASK,
      id: `t${n}`,
      summary: `Task ${n}`,
      team_id: n > 4 ? 'b' : 'zpc',
    }));
    serve(dashboardSummary({ assigned_items: six }));
    await renderDashboard();

    expect(items()).toHaveLength(5);
    expect(within(assigned()).getByText('6 items')).toBeInTheDocument();
    await userEvent.click(within(assigned()).getByRole('link', { name: en.assigned.all }));
    expect(address()).toHaveTextContent('/teams/zpc#problems');
    expect(navigatedState()).toMatchObject({ ...FROM_DASHBOARD, mine: true });
  });

  it('The viewer has no assigned items', async () => {
    serve(dashboardSummary({ assigned_items: [] }));
    await renderDashboard();

    expect(within(assigned()).getByText(en.assigned.empty)).toBeInTheDocument();
    expect(within(assigned()).queryByRole('list')).not.toBeInTheDocument();
  });

  it('A stage is changed from the dashboard', async () => {
    const patches: string[] = [];
    serve(dashboardSummary(), (url, init) => {
      if (init?.method === 'PATCH') {
        patches.push(`${url} ${String(init.body)}`);
        serve(dashboardSummary({ assigned_items: [PROBLEM, { ...TASK, stage: 'do' }] }));
        return { ok: true, status: 200, json: async () => ({}) } as Response;
      }
      return undefined;
    });
    await renderDashboard('pl');

    await userEvent.click(
      screen.getByRole('button', { name: `Zmień etap i więcej: ${TASK.summary}` }),
    );
    await userEvent.click(screen.getByRole('menuitem', { name: pl.pdca.do }));

    expect(patches).toEqual(['/api/teams/zpc/tasks/task-runbook {"stage":"do"}']);
    await waitFor(() =>
      expect(within(assigned(pl)).getAllByRole('listitem')[1]).toHaveTextContent('Do – realizacja'),
    );
    expect(within(assigned(pl)).getByRole('status')).toHaveTextContent(
      'ma teraz etap Do – realizacja',
    );
  });

  it('Reaching act closes the item', async () => {
    const patches: string[] = [];
    serve(dashboardSummary(), (_url, init) => {
      if (init?.method === 'PATCH') {
        patches.push(String(init.body));
        serve(dashboardSummary({ assigned_items: [TASK] }));
        return { ok: true, status: 200, json: async () => ({}) } as Response;
      }
      return undefined;
    });
    await renderDashboard();

    await userEvent.click(
      screen.getByRole('button', { name: `Change stage and more: ${PROBLEM.summary}` }),
    );
    await userEvent.click(screen.getByRole('menuitem', { name: en.pdca.act }));
    // Closing archives it for good, so it is asked first.
    expect(patches).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: en.items.confirmClose }));

    expect(patches).toEqual(['{"stage":"act"}']);
    await waitFor(() => expect(within(assigned()).getAllByRole('listitem')).toHaveLength(1));
  });

  it('The item is shown on its board', async () => {
    await renderDashboard();

    await userEvent.click(
      screen.getByRole('button', { name: `Change stage and more: ${PROBLEM.summary}` }),
    );
    await userEvent.click(screen.getByRole('menuitem', { name: en.assigned.showOnBoard }));

    expect(address()).toHaveTextContent('/teams/zpc#problem-problem-availability');
  });
});

describe('My teams', () => {
  const teamRow = (t: Translations = en) => within(myTeams(t)).getAllByTestId('team-summary-row');

  it('Teams are listed in order of their next meeting', async () => {
    const later = { ...TEAM, id: 'b', name: 'Later team', next_meeting_at: '2026-12-22T09:00:00Z' };
    const none = { ...TEAM, id: 'c', name: 'No meeting', next_meeting_at: null, schedule: null };
    serve(dashboardSummary({ teams: [TEAM, later, none] }));

    await renderDashboard();

    expect(teamRow().map((node) => node.textContent?.split(/Leader|Member/)[0])).toEqual([
      'Zespół Platformy Cyfrowej',
      'Later team',
      'No meeting',
    ]);
  });

  it("A row leads to the team's board", async () => {
    await renderDashboard();

    await userEvent.click(within(myTeams()).getByRole('link', { name: TEAM.name }));

    expect(address()).toHaveTextContent(/^\/teams\/zpc$/);
    expect(navigatedState()).toMatchObject(FROM_DASHBOARD);
  });

  it('The closed figure leads to the archive', async () => {
    await renderDashboard();

    await userEvent.click(
      within(myTeams()).getByRole('link', { name: `${TEAM.name}: 2 closed, open the archive` }),
    );

    expect(address()).toHaveTextContent('/teams/zpc?view=archived');
  });

  it('The problems and tasks are counted per team', async () => {
    serve(
      dashboardSummary({
        teams: [{ ...TEAM, items: { not_started: 1, in_progress: 3, overdue: 1, closed: 3 } }],
      }),
    );
    await renderDashboard('pl');

    const [team] = teamRow(pl);
    expect(team).toHaveTextContent('4aktywne · 1 nierozpoczęte, 3 w toku');
    expect(team).toHaveTextContent('1po terminie');
    expect(team).toHaveTextContent('3zamknięte');
  });

  it("The viewer's role is shown per team", async () => {
    const teams = [
      TEAM,
      { ...TEAM, id: 'b', name: 'B', role: 'deputy' as const },
      { ...TEAM, id: 'c', name: 'C', role: 'member' as const },
    ];
    serve(dashboardSummary({ teams }));
    const { unmount } = await renderDashboard();
    expect(teamRow().map((node) => node.textContent)).toEqual([
      expect.stringContaining('Leader · '),
      expect.stringContaining('Leader deputy · '),
      expect.stringContaining('Member · '),
    ]);
    unmount();

    await renderDashboard('pl');
    expect(teamRow(pl).map((node) => node.textContent)).toEqual([
      expect.stringContaining('Lider · '),
      expect.stringContaining('Zastępca lidera · '),
      expect.stringContaining('Członek · '),
    ]);
  });

  it("A team's size and schedule are shown", async () => {
    await renderDashboard('pl');

    expect(teamRow(pl)[0]).toHaveTextContent('Lider · 4 osoby · spotkania w poniedziałki o 09:30');
  });

  it('A team with no meeting and no schedule', async () => {
    serve(
      dashboardSummary({
        teams: [{ ...TEAM, schedule: null, next_meeting_at: null }],
        meetings: [],
      }),
    );
    await renderDashboard();

    expect(teamRow()[0]).toHaveTextContent('Leader · 4 people · no schedule');
  });

  it('A viewer on no team', async () => {
    serve(dashboardSummary({ teams: [], meetings: [], assigned_items: [] }));
    await renderWithLanguage(
      <>
        <DashboardPage />
        <AddressProbe />
      </>,
      'pl',
    );

    expect(await screen.findByText(pl.home.noTeam)).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: pl.upcoming.heading })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: pl.teamRows.heading })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: pl.home.noTeamLink }));
    expect(address()).toHaveTextContent(/^\/teams$/);
  });

  it("The dashboard's list links are links", async () => {
    await renderDashboard();

    for (const link of [
      within(myTeams()).getByRole('link', { name: TEAM.name }),
      within(myTeams()).getByRole('link', { name: /closed, open the archive/ }),
      within(assigned()).getByRole('link', { name: TASK.summary }),
    ]) {
      expect(link).not.toHaveClass('MuiButton-root');
    }
  });
});

describe('loading and failure', () => {
  it('The dashboard reports that it is loading', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    await renderWithLanguage(<DashboardPage />, 'en');

    expect(screen.getByRole('status')).toHaveTextContent(en.home.loading);
    expect(document.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(0);
  });

  it('The dashboard reports a failure', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) } as Response);

    await renderWithLanguage(<DashboardPage />, 'pl');

    const alert = await screen.findByRole('alert', {}, { timeout: 15_000 });
    expect(alert).toHaveTextContent(pl.home.loadFailed);
    expect(within(alert).getByRole('button', { name: pl.home.retry })).toBeEnabled();
  }, 20_000);

  it('Trying again after a failure', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) } as Response);
    await renderWithLanguage(<DashboardPage />, 'en');
    const alert = await screen.findByRole('alert', {}, { timeout: 15_000 });
    serve(dashboardSummary());

    await userEvent.click(within(alert).getByRole('button', { name: en.home.retry }));

    expect(await screen.findByRole('region', { name: en.upcoming.heading })).toBeInTheDocument();
    expect(screen.queryByText(en.home.loadFailed)).not.toBeInTheDocument();
  }, 20_000);
});
