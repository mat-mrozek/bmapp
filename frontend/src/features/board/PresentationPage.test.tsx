/**
 * The presentation mode. One test per scenario of
 * specs/presentation-mode/spec.md, and "Hidden names stay hidden in the
 * presentation mode" of specs/pulse-check; how many tiles fit in a row is the
 * e2e suite's to measure.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../routes';
import { AddressProbe } from '../../test/AddressProbe';
import { renderWithLanguage } from '../../test/render';
import { en } from '../../i18n/en';
import {
  board,
  definition,
  findTile,
  jsonResponse,
  LEADER_NAME,
  LEADER,
  MEETINGS,
  MEMBER,
  MONDAY,
  noItems,
  problem,
  pulseAnswer,
  pulseResults,
  serveBoard,
  task,
  TEAM_ID,
  tile,
  TREND,
  writesOf,
  type Fixtures,
} from './boardFixture';

const COMING = 'm-2026-10-14';
const PRESENTATION = `/teams/${TEAM_ID}/presentation`;
const fetchMock = vi.fn();
let fixtures: Fixtures;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(MONDAY);
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  fixtures = {
    boards: Object.fromEntries(MEETINGS.meetings.map((m) => [m.id, board(m.date)])),
    trend: TREND,
    items: noItems(),
    write: () => jsonResponse({}),
  };
  serveBoard(fetchMock, fixtures);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Through the application's own routes, so what frames the page is the real thing. */
async function open(route: string, email = MEMBER) {
  await renderWithLanguage(
    <>
      <AppRoutes completeSignIn={async () => true} />
      <AddressProbe />
    </>,
    'en',
    { route, auth: { email } },
  );
  await screen.findByRole('heading', { level: 1, name: 'Platform' });
  return userEvent.setup();
}

const address = () => screen.getByTestId('address').textContent;
const presented = () => screen.getByTestId('presented-meeting').textContent;
const end = () => screen.getByRole('button', { name: en.presentation.end });

describe('the presentation mode is a page of its own', () => {
  it("The presentation opens on the board's meeting", async () => {
    const user = await open(`/teams/${TEAM_ID}?meeting=m-2026-09-30`);
    // The application's header has the account menu; the presentation has none.
    expect(document.querySelector('[aria-controls="account-menu"]')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: en.teamHeader.present }));

    expect(address()).toBe(`${PRESENTATION}?meeting=m-2026-09-30`);
    expect(presented()).toBe('Wed 30.09.2026');
    expect(await findTile('Revenue')).toBeInTheDocument();
    expect(document.querySelector('[aria-controls="account-menu"]')).toBeNull();
    expect(screen.getByTestId('declarations-strip')).toBeInTheDocument();
    expect(document.querySelector('.MuiButton-contained')).toBeNull();
  });

  it('Ending returns to the board', async () => {
    const user = await open(`${PRESENTATION}?meeting=${COMING}`);
    await user.click(screen.getByRole('button', { name: en.board.previousMeeting }));
    expect(presented()).toBe('Wed 07.10.2026');

    await user.click(end());
    expect(address()).toBe(`/teams/${TEAM_ID}?meeting=m-2026-10-07`);
    cleanup();

    const again = await open(`${PRESENTATION}?meeting=${COMING}`);
    await again.keyboard('{Escape}');
    expect(address()).toBe(`/teams/${TEAM_ID}?meeting=${COMING}`);
  });

  it('Escape closes what is open first', async () => {
    const user = await open(`${PRESENTATION}?meeting=${COMING}`);
    await user.click(await findTile('Revenue'));
    await screen.findByRole('dialog', { name: 'Revenue' });

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(address()).toBe(`${PRESENTATION}?meeting=${COMING}`);
    expect(end()).toBeInTheDocument();
  });

  it('The view survives a reload', async () => {
    fixtures.pulse = { [COMING]: pulseResults() };
    const user = await open(`${PRESENTATION}?meeting=${COMING}`);
    await user.click(screen.getByRole('tab', { name: /^Pulse Check/ }));
    const reloaded = address()!;
    expect(reloaded).toBe(`${PRESENTATION}?meeting=${COMING}&view=pulse`);
    cleanup();

    await open(reloaded);

    expect(presented()).toBe('Wed 14.10.2026');
    expect(await screen.findByText('7 of 11')).toBeInTheDocument();
  });

  it('The bar counts what each view holds', async () => {
    fixtures.boards[COMING] = board('2026-10-14', {
      completeness: { recorded: 7, total: 7, missing: [], owing: 0 },
    });
    fixtures.pulse = { [COMING]: pulseResults(COMING, { answered: 4, members: 4 }) };
    fixtures.items!.problems.active = ['a', 'b', 'c'].map((id) => problem({ id }));
    fixtures.items!.tasks.active = ['d', 'e', 'f'].map((id) => task({ id }));
    await open(`${PRESENTATION}?meeting=${COMING}`);

    for (const name of ['Metrics · 7/7', 'Problems and tasks · 6', 'Pulse Check · 4/4']) {
      expect(await screen.findByRole('tab', { name })).toBeInTheDocument();
    }
  });

  it('A team without meetings', async () => {
    const served = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url: string, init?: RequestInit) =>
      url.endsWith('/meetings')
        ? Promise.resolve(jsonResponse({ ...MEETINGS, meetings: [] }))
        : served(url, init),
    );
    const user = await open(PRESENTATION);

    expect(await screen.findByText(en.board.noMeetings)).toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    await user.click(end());
    expect(address()).toBe(`/teams/${TEAM_ID}`);
  });

  it('A meeting that cannot be loaded can be tried again', async () => {
    const answer = fixtures.boards[COMING]!;
    delete fixtures.boards[COMING];
    const user = await open(`${PRESENTATION}?meeting=${COMING}`);
    expect(await screen.findByRole('alert')).toHaveTextContent(en.board.loadFailed);
    expect(end()).toBeEnabled();

    fixtures.boards[COMING] = answer;
    await user.click(screen.getByRole('button', { name: en.home.retry }));

    expect(await findTile('Revenue')).toBeInTheDocument();
  });

  it('Hidden names stay hidden in the presentation mode', async () => {
    fixtures.items!.problems.active = [
      problem({
        responsible: { employee_id: 'emp-anna', email: LEADER, display_name: LEADER_NAME },
      }),
    ];
    const hideNames = () => screen.getByRole('switch', { name: en.meetingBar.hideNames });
    const user = await open(`/teams/${TEAM_ID}?meeting=${COMING}`);
    await user.click(hideNames());

    await user.click(screen.getByRole('link', { name: en.teamHeader.present }));
    expect(hideNames()).toBeChecked();
    await user.click(screen.getByRole('tab', { name: /^Problems and tasks/ }));
    expect(await screen.findByText('Builds are flaky')).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(LEADER_NAME);

    await user.click(end());
    await screen.findByRole('tab', { name: en.teamHeader.board });
    expect(hideNames()).toBeChecked();
    // Out of the history entry, which the browser would keep over a reload.
    await waitFor(() =>
      expect(screen.getByTestId('location-state').textContent).not.toContain('hideNames'),
    );
  });
});

describe('the presented metrics', () => {
  it('Only what needs attention is presented', async () => {
    const statuses = ['red', 'amber', 'amber', 'green', 'green', 'green', 'no_threshold'] as const;
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: statuses.map((status, index) =>
        tile({
          metric: definition({
            id: `metric-${index}`,
            name: `Metric ${index}`,
            position: index,
            group: { id: `g-${status}`, name: `Group ${status}`, position: 0 },
          }),
          status,
        }),
      ),
    });
    const user = await open(`${PRESENTATION}?meeting=${COMING}`);
    const tiles = () => screen.getAllByRole('button', { name: /^Metric \d/ });
    await findTile('Metric 0');
    expect(tiles()).toHaveLength(7);

    await user.click(screen.getByRole('button', { name: 'Needs attention · 3' }));

    expect(tiles()).toHaveLength(3);
    expect(screen.getByRole('region', { name: 'Group red' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Group green' })).not.toBeInTheDocument();
  });
});

describe('the presented problems and tasks', () => {
  beforeEach(() => {
    fixtures.items!.problems.active = [
      problem({ id: 'p-1', summary: 'Outage', overdue: true, due_on: '2026-10-09' }),
      problem({ id: 'p-2', summary: 'Slow support' }),
      problem({ id: 'p-3', summary: 'Regressions' }),
    ];
    fixtures.items!.tasks.active = ['Rota', 'Tests', 'Manual'].map((summary, index) =>
      task({ id: `t-${index}`, summary, stage: 'plan' }),
    );
  });

  const listOf = (name: string) => screen.getByRole('region', { name });

  it('The items are summed up', async () => {
    fixtures.items!.tasks.active[0]!.overdue = true;
    await open(`${PRESENTATION}?meeting=${COMING}&view=items`);

    for (const text of ['3 problems', '3 tasks', '2 overdue']) {
      expect(await screen.findByText(text)).toBeInTheDocument();
    }
    expect(within(listOf(en.items.problemsHeading)).getAllByRole('listitem')).toHaveLength(3);
    expect(within(listOf(en.items.tasksHeading)).getAllByRole('listitem')).toHaveLength(3);
  });

  it('Only the overdue items are presented', async () => {
    const user = await open(`${PRESENTATION}?meeting=${COMING}&view=items`);

    await user.click(await screen.findByRole('button', { name: 'Overdue · 1' }));

    expect(within(listOf(en.items.problemsHeading)).getAllByRole('listitem')).toHaveLength(1);
    expect(within(listOf(en.items.tasksHeading)).getByText(en.items.noneOverdue)).toBeVisible();
  });

  it('A stage is changed during the meeting', async () => {
    fixtures.write = () => {
      fixtures.items!.tasks.active[0]!.stage = 'check';
      return jsonResponse(fixtures.items!.tasks.active[0]);
    };
    const user = await open(`${PRESENTATION}?meeting=${COMING}&view=items`);

    await user.click(
      await screen.findByRole('button', { name: en.items.menu.replace('{{summary}}', 'Rota') }),
    );
    await user.click(await screen.findByRole('menuitem', { name: en.pdca.check }));

    expect(
      await within(listOf(en.items.tasksHeading)).findByText(en.pdca.check),
    ).toBeInTheDocument();
    expect(writesOf(fetchMock)).toHaveLength(1);
    expect(address()).toContain(PRESENTATION);
  });
});

describe('the presented pulse check', () => {
  const results = () =>
    pulseResults(COMING, {
      answered: 4,
      members: 4,
      average: '3.75',
      status: 'amber',
      previous: { meeting_id: 'm-2026-10-07', date: '2026-10-07', average: '3.50' },
      change: '0.25',
      distribution: { '1': 0, '2': 0, '3': 2, '4': 1, '5': 1 },
      missing: [],
      missing_count: 0,
      answers: [
        pulseAnswer('ala@example.com', 5),
        pulseAnswer('bartek@example.com', 4),
        pulseAnswer('celina@example.com', 3),
        pulseAnswer('darek@example.com', 3),
      ],
    });
  const pulseView = `${PRESENTATION}?meeting=${COMING}&view=pulse`;

  it('The results are presented', async () => {
    fixtures.pulse = { [COMING]: results() };
    await open(pulseView);

    const answered = await screen.findByRole('region', { name: en.pulse.answeredLabel });
    expect(answered).toHaveTextContent('4 of 4');
    expect(answered).toHaveTextContent(en.pulse.everyone);
    const average = screen.getByRole('region', { name: en.presentation.averageLabel });
    expect(average).toHaveTextContent('3.75out of 5');
    expect(average).toHaveTextContent('Amber');
    expect(average).toHaveTextContent('+0.25 vs 07.10');
    const answers = screen.getByRole('table', { name: en.pulse.answersHeading });
    expect(within(answers).getAllByRole('rowheader')).toHaveLength(4);
    expect(within(answers).getAllByRole('row')[1]).toHaveTextContent('5 – Very good');
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('A viewer who may not read the answers', async () => {
    fixtures.pulse = { [COMING]: { ...results(), answers: null, missing: null } };
    await open(pulseView, 'stranger@example.com');

    expect(await screen.findByRole('region', { name: en.pulse.trendTitle })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: en.pulse.answersHeading })).not.toBeInTheDocument();
  });

  it('Nobody has answered', async () => {
    await open(pulseView);

    expect(await screen.findByText(en.pulse.empty)).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: en.pulse.trendTitle })).not.toBeInTheDocument();
  });
});
