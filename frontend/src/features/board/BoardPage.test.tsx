/**
 * The board page. One test per scenario of the board's requirements in
 * specs/metric-values/spec.md, then the scenarios other capabilities hold it to.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type InitialEntry, Link, Route, Routes } from 'react-router';
import { BoardPage } from './BoardPage';
import { defaultMeeting } from './meetingShown';
import { renderWithLanguage } from '../../test/render';
import { AddressProbe } from '../../test/AddressProbe';
import { en } from '../../i18n/en';
import { pl } from '../../i18n/pl';
import type { Language } from '../../i18n/languages';
import type { BoardMetric } from '../../api/metrics';
import {
  ADMIN,
  board,
  definition,
  errorResponse,
  findTile,
  FOUR_MISSING,
  LEADER,
  LEADER_NAME,
  MEETINGS,
  MEMBER,
  MEMBER_NAME,
  meetingShown,
  MONDAY,
  noItems,
  problem,
  pulseResults,
  ragTile,
  task,
  serveBoard,
  SEVEN_ANSWERS,
  TEAM_ID,
  threshold,
  tile,
  TREND,
  type Fixtures,
  jsonResponse,
} from './boardFixture';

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
    write: () => jsonResponse({}),
  };
  serveBoard(fetchMock, fixtures);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function renderBoard(
  language: Language = 'en',
  auth: { email?: string; isAdmin?: boolean } = { email: MEMBER },
  route: InitialEntry = `/teams/${TEAM_ID}`,
) {
  await renderWithLanguage(
    <>
      <Routes>
        <Route path="/teams/:teamId" element={<BoardPage />} />
        <Route path="*" element={null} />
      </Routes>
      <AddressProbe />
    </>,
    language,
    { route, auth },
  );
  await screen.findByRole('heading', { level: 1, name: 'Platform' });
}

function address(): URLSearchParams {
  return new URL(screen.getByTestId('address').textContent ?? '', 'http://app').searchParams;
}

function boardRequests(): string[] {
  return (fetchMock.mock.calls as [string][])
    .map(([url]) => url)
    .filter((url) => url.endsWith('/board'));
}

/** Answers one kind of read differently from the fixtures. */
function serveInstead(matches: (url: string) => boolean, answer: () => Response) {
  const served = fetchMock.getMockImplementation()!;
  fetchMock.mockImplementation((url: string, init?: RequestInit) =>
    matches(url) ? Promise.resolve(answer()) : served(url, init),
  );
}

const noMeetings = () =>
  serveInstead(
    (url) => url.endsWith('/meetings'),
    () => jsonResponse({ ...MEETINGS, meetings: [] }),
  );

/** The tiles' names in the order shown, group by group. */
const tilesIn = (region: HTMLElement) =>
  within(region)
    .getAllByRole('listitem')
    .map((item) => item.textContent);

const COMING = 'm-2026-10-14';

describe('the board page', () => {
  it('The board opens on the coming meeting', async () => {
    await renderBoard();

    expect(meetingShown()).toBe(COMING);
    expect(await findTile('Revenue')).toBeInTheDocument();
    expect(boardRequests()).toEqual([`/api/teams/${TEAM_ID}/meetings/${COMING}/board`]);
  });

  it('opens on a meeting held today, and on the latest when none is to come', () => {
    expect(defaultMeeting(MEETINGS.meetings, '2026-10-14')?.date).toBe('2026-10-14');
    expect(defaultMeeting(MEETINGS.meetings, '2026-11-02')?.date).toBe('2026-10-21');
    expect(defaultMeeting([], '2026-11-02')).toBeUndefined();
  });

  it('Colour is never the only signal', async () => {
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: [
        tile(),
        tile({
          metric: definition({ id: 'metric-bugs', name: 'Open bugs' }),
          status: 'red',
          set_by_hand: true,
          manual_status: 'red',
          comment: 'Release slipped',
        }),
        tile({ metric: definition({ id: 'metric-nps', name: 'NPS' }), status: 'green' }),
      ],
    });
    await renderBoard();

    expect(await findTile('Revenue')).toHaveTextContent('Amber');
    expect(await findTile('Open bugs')).toHaveTextContent('Red · by hand');
    expect(await findTile('NPS')).toHaveTextContent('Green');
  });

  it('A board without metrics', async () => {
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: [],
      completeness: { recorded: 0, total: 0, missing: [], owing: 0 },
    });
    await renderBoard('en', { email: LEADER });

    expect(await screen.findByText(en.board.noMetrics)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: en.board.configureLink })).toHaveAttribute(
      'href',
      `/teams/${TEAM_ID}/metrics`,
    );
    expect(screen.queryByRole('button', { name: en.board.record })).not.toBeInTheDocument();
  });

  it('does not offer the settings link in that message to a member', async () => {
    fixtures.boards[COMING] = board('2026-10-14', { metrics: [] });
    await renderBoard('en', { email: MEMBER });

    expect(await screen.findByText(en.board.noMetrics)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: en.board.configureLink })).not.toBeInTheDocument();
  });

  it("Tiles follow the board's layout", async () => {
    const finance = { id: 'g-finance', name: 'Finance', position: 0 };
    const quality = { id: 'g-quality', name: 'Quality', position: 1 };
    // "Delivery" (position 2) holds no metric, so nothing on the board names it.
    const at = (name: string, group: typeof finance | null, position: number) =>
      tile({ metric: definition({ id: `metric-${name}`, name, group, position }) });
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: [
        at('Morale', null, 0),
        at('Bugs', quality, 1),
        at('Revenue', finance, 0),
        at('Defects', quality, 0),
      ],
    });
    await renderBoard();

    await findTile('Revenue');
    const headings = within(screen.getByTestId('board-metrics')).getAllByRole('heading');
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Finance',
      'Quality',
      en.board.noGroup,
    ]);
    expect(tilesIn(screen.getByRole('region', { name: 'Quality' }))).toEqual([
      expect.stringMatching(/^Defects/),
      expect.stringMatching(/^Bugs/),
    ]);
    expect(tilesIn(screen.getByRole('region', { name: en.board.noGroup }))).toEqual([
      expect.stringMatching(/^Morale/),
    ]);
  });

  it('A hidden metric has no tile', async () => {
    const headcount = { id: 'g-headcount', name: 'Headcount', position: 0 };
    const metric = (name: string, position: number, hidden: boolean) =>
      definition({ id: `metric-${position}`, name, group: headcount, position, hidden });
    fixtures.boards[COMING] = board('2026-10-14', {
      // The state's count is the server's, and counts the hidden metric too.
      completeness: { recorded: 2, total: 2, missing: [], owing: 0 },
      metrics: [
        tile({ metric: metric('Zatrudnienie', 0, true), value: '412' }),
        tile({ metric: metric('Zatrudnienie delta', 1, false), value: '3' }),
      ],
    });
    await renderBoard();

    expect(tilesIn(await screen.findByRole('region', { name: 'Headcount' }))).toEqual([
      expect.stringMatching(/^Zatrudnienie delta/),
    ]);
    expect(screen.getByTestId('meeting-state')).toHaveTextContent('2 of 2 values in');
    expect(screen.getByRole('button', { name: 'All · 1' })).toBeInTheDocument();
  });

  it('A group of hidden metrics is left out', async () => {
    const base = { id: 'g-base', name: 'Base values', position: 1 };
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: [
        tile(),
        tile({
          metric: definition({ id: 'metric-base', name: 'Base', group: base, hidden: true }),
        }),
      ],
    });
    await renderBoard();

    await screen.findByRole('region', { name: 'Finance' });
    expect(screen.queryByRole('heading', { name: 'Base values' })).not.toBeInTheDocument();
  });

  it('A board that cannot be loaded can be tried again', async () => {
    const user = userEvent.setup();
    const answer = fixtures.boards[COMING]!;
    delete fixtures.boards[COMING];
    await renderBoard();
    expect(await screen.findByRole('alert')).toHaveTextContent(en.board.loadFailed);

    fixtures.boards[COMING] = answer;
    await user.click(screen.getByRole('button', { name: en.home.retry }));

    expect(await findTile('Revenue')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('A team without meetings', async () => {
    fixtures.items = noItems();
    fixtures.items.problems.active = [problem()];
    noMeetings();
    await renderBoard();

    expect(screen.getByText(en.board.noMeetings)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: en.board.openMeetingLink })).toHaveAttribute(
      'href',
      `/teams/${TEAM_ID}/meetings`,
    );
    expect(await screen.findByText('Builds are flaky')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: en.board.record })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: en.teamHeader.present })).not.toBeInTheDocument();
  });

  it('says a team that does not exist is not found', async () => {
    serveInstead(
      (url) => url.endsWith(`/teams/${TEAM_ID}`),
      () => errorResponse(404, null, 'team.not_found'),
    );
    await renderWithLanguage(
      <Routes>
        <Route path="/teams/:teamId" element={<BoardPage />} />
      </Routes>,
      'en',
      { route: `/teams/${TEAM_ID}` },
    );

    expect(await screen.findByRole('heading', { name: en.board.notFound })).toBeInTheDocument();
  });

  it('shows placeholders while the meeting is on its way', async () => {
    const served = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url: string, init?: RequestInit) =>
      url.endsWith('/board') ? new Promise(() => undefined) : served(url, init),
    );
    await renderBoard();

    expect(screen.getByText(en.board.loading)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: en.items.problemsHeading })).toBeInTheDocument();
  });

  it('The board carries no back link', async () => {
    await renderBoard(
      'en',
      { email: MEMBER },
      { pathname: `/teams/${TEAM_ID}`, state: { from: { screen: 'myTeams', path: '/my-teams' } } },
    );

    expect(screen.queryByRole('link', { name: en.back.myTeams })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Back to/ })).not.toBeInTheDocument();
  });
});

describe("the board's meeting navigator", () => {
  const chooser = () => screen.getByRole('button', { name: /^Meeting / });

  it('A meeting is chosen from the menu', async () => {
    const user = userEvent.setup();
    await renderBoard();

    await user.click(chooser());
    const meetings = screen.getAllByRole('menuitemradio');
    // Latest first, the one shown marked.
    expect(meetings.map((item) => item.textContent)).toEqual([
      'Meeting Wed 21.10.2026, 13:00',
      'Meeting Wed 14.10.2026, 13:00',
      'Meeting Wed 07.10.2026, 13:00',
      'Meeting Wed 30.09.2026, 13:00',
    ]);
    expect(meetings[1]).toHaveAttribute('aria-checked', 'true');
    await user.click(meetings[3]!);

    await waitFor(() => expect(meetingShown()).toBe('m-2026-09-30'));
    expect(address().get('meeting')).toBe('m-2026-09-30');
    expect(screen.getByRole('button', { name: en.board.previousMeeting })).toBeDisabled();
  });

  it('steps to the previous meeting, and opens on the one the address names', async () => {
    const user = userEvent.setup();
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?meeting=m-2026-10-07`);
    expect(meetingShown()).toBe('m-2026-10-07');

    await user.click(screen.getByRole('button', { name: en.board.previousMeeting }));

    expect(meetingShown()).toBe('m-2026-09-30');
    expect(boardRequests().at(-1)).toBe(`/api/teams/${TEAM_ID}/meetings/m-2026-09-30/board`);
  });

  it("The meeting's state is one sentence", async () => {
    const user = userEvent.setup();
    const counted = (recorded: number) => ({ recorded, total: 7, missing: [], owing: 0 });
    fixtures.boards['m-2026-10-07'] = board('2026-10-07', { completeness: counted(6) });
    fixtures.boards[COMING] = board('2026-10-14', { completeness: counted(2) });
    fixtures.pulse = {
      'm-2026-10-07': pulseResults('m-2026-10-07', { answered: 4, members: 4 }),
      [COMING]: pulseResults(COMING, { answered: 0, members: 4 }),
    };
    await renderBoard('pl', { email: MEMBER }, `/teams/${TEAM_ID}?meeting=m-2026-10-07`);

    const state = screen.getByTestId('meeting-state');
    await waitFor(() =>
      expect(state).toHaveTextContent('Zakończone · wpisano 6 z 7 wyników · Pulse Check 4 z 4'),
    );
    await user.click(screen.getByRole('button', { name: pl.board.nextMeeting }));
    await waitFor(() =>
      expect(state).toHaveTextContent(
        'Otwarte (za 2 dni) · wpisano 2 z 7 wyników · Pulse Check 0 z 4',
      ),
    );
  });

  it('A meeting that takes no values says so', async () => {
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?meeting=m-2026-09-30`);

    await waitFor(() =>
      expect(screen.getByTestId('meeting-state')).toHaveTextContent(/^Held, read-only · /),
    );
  });

  it('follows a recorded value without a reload', async () => {
    const counted = (recorded: number, entry: BoardMetric) =>
      board('2026-10-14', {
        metrics: [entry],
        completeness: { recorded, total: 14, missing: [], owing: 0 },
      });
    fixtures.boards[COMING] = counted(12, ragTile({ rag: null, comment: null }));
    fixtures.write = () => {
      fixtures.boards[COMING] = counted(13, ragTile({ rag: 'green', comment: null }));
      return jsonResponse({});
    };
    const user = userEvent.setup();
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?mode=record`);
    await waitFor(() =>
      expect(screen.getByTestId('meeting-state')).toHaveTextContent('12 of 14 values in'),
    );

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'RAG status: Health' }),
      'Green',
    );
    await user.tab();

    await waitFor(() =>
      expect(screen.getByTestId('meeting-state')).toHaveTextContent('13 of 14 values in'),
    );
  });
});

describe("the team's header and tabs", () => {
  it('The header describes the team', async () => {
    await renderBoard('pl');

    expect(
      screen.getByText('Lider: Anna Nowak · 2 osoby · spotkania w środy o 13:00'),
    ).toBeInTheDocument();
  });

  it('Recording is the primary action', async () => {
    const user = userEvent.setup();
    await renderBoard();

    const record = await screen.findByRole('button', { name: en.board.record });
    // One filled button on the page, and it is this one.
    expect([...document.querySelectorAll('.MuiButton-contained')]).toEqual([record]);
    await user.click(record);

    expect(
      await screen.findByRole('region', { name: /Values at the meeting on/ }),
    ).toBeInTheDocument();
    expect(address().get('mode')).toBe('record');
    expect(address().get('meeting')).toBe(COMING);
  });

  it('A frozen meeting offers a list', async () => {
    const frozen = `/teams/${TEAM_ID}?meeting=m-2026-09-30`;
    await renderBoard('en', { email: MEMBER }, frozen);
    expect(await screen.findByRole('button', { name: en.board.list })).toBeInTheDocument();
    expect(document.querySelector('.MuiButton-contained')).toBeNull();
    cleanup();

    await renderBoard('en', { email: ADMIN, isAdmin: true }, frozen);
    expect(await screen.findByRole('button', { name: en.board.correct })).toBeInTheDocument();
    expect(document.querySelector('.MuiButton-contained')).toBeNull();
  });

  it('The tabs count the answers and the archive', async () => {
    fixtures.pulse = { [COMING]: pulseResults(COMING, { answered: 3, members: 4 }) };
    fixtures.items = noItems();
    fixtures.items.problems.archived = [problem({ archived: true, stage: 'act' })];
    fixtures.items.tasks.archived = [task({ archived: true, stage: 'act' })];
    await renderBoard();

    expect(await screen.findByRole('tab', { name: 'Pulse Check · 3/4' })).toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: 'Archive · 2' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: en.teamHeader.board })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it("The board's own links are links", async () => {
    await renderBoard();

    // Tabs, so no button's border; each is an address of its own.
    const tab = (name: string) => screen.getByRole('tab', { name });
    expect(tab(en.teamHeader.meetings)).toHaveAttribute('href', `/teams/${TEAM_ID}/meetings`);
    expect(tab(en.teamHeader.settings)).toHaveAttribute('href', `/teams/${TEAM_ID}/metrics`);
    for (const name of [en.board.previousMeeting, en.board.nextMeeting]) {
      expect(screen.getByRole('button', { name })).toHaveClass('MuiButton-outlined');
    }
  });

  it('The More menu leads to the team’s other pages', async () => {
    const user = userEvent.setup();
    await renderBoard();
    await screen.findByRole('tab', { name: /^Pulse Check · / });

    await user.click(screen.getByRole('button', { name: en.teamHeader.more }));

    const addressOf = (name: string) => screen.getByRole('menuitem', { name }).getAttribute('href');
    expect(addressOf(en.teamHeader.pulseAnswer)).toBe(
      `/teams/${TEAM_ID}?meeting=${COMING}&view=pulse&mode=answer`,
    );
    expect(addressOf(en.teamHeader.members)).toBe(`/teams/${TEAM_ID}/members`);
    expect(addressOf(en.teamHeader.projectsAndProducts)).toBe(
      `/teams/${TEAM_ID}/projects-and-products`,
    );
  });

  it('offers no answer of one’s own to someone who is not on the team', async () => {
    const user = userEvent.setup();
    await renderBoard('en', { email: 'stranger@example.com' });
    await screen.findByRole('tab', { name: /^Pulse Check · / });

    await user.click(screen.getByRole('button', { name: en.teamHeader.more }));

    expect(screen.queryByRole('menuitem', { name: en.teamHeader.pulseAnswer })).toBeNull();
  });

  it('A page opened from the board leads back to the board', async () => {
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?meeting=m-2026-09-30`);

    await userEvent.click(screen.getByRole('tab', { name: en.teamHeader.meetings }));

    expect(JSON.parse(screen.getByTestId('location-state').textContent!)).toMatchObject({
      from: { screen: 'board', path: `/teams/${TEAM_ID}?meeting=m-2026-09-30` },
    });
  });
});

describe('the statuses are summed up and filtered', () => {
  /** A group per status, so a group left with nothing can be told. */
  const withStatuses = (...statuses: BoardMetric['status'][]) =>
    board('2026-10-14', {
      metrics: statuses.map((status, index) =>
        tile({
          metric: definition({
            id: `metric-${index}`,
            name: `Metric ${index}`,
            position: index,
            group: { id: `g-${status}`, name: `Group ${status}`, position: 0 },
          }),
          status,
          value: status === 'no_data' ? null : '90',
        }),
      ),
    });

  it('The statuses are counted', async () => {
    fixtures.boards[COMING] = withStatuses(
      'amber',
      'green',
      'green',
      'amber',
      'green',
      'green',
      'no_data',
    );
    await renderBoard('pl');

    await findTile('Metric 0');
    const chips = [...document.querySelectorAll('.MuiChip-sizeMedium')];
    expect(chips.map((chip) => chip.textContent)).toEqual(['2 Żółte', '4 Zielone', '1 bez wyniku']);
  });

  it('Only what needs attention is shown', async () => {
    const user = userEvent.setup();
    fixtures.boards[COMING] = withStatuses(
      'red',
      'amber',
      'amber',
      'green',
      'green',
      'no_data',
      'no_threshold',
    );
    await renderBoard();

    const filter = await screen.findByRole('button', { name: 'Needs attention · 3' });
    expect(filter).toHaveAttribute('aria-pressed', 'false');
    await user.click(filter);

    expect(filter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'All · 7' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getAllByRole('button', { name: /^Metric \d/ })).toHaveLength(3);
    expect(screen.queryByRole('region', { name: 'Group green' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Group red' })).toBeInTheDocument();
  });

  it('The chosen view is marked selected', async () => {
    await renderBoard();

    expect(await screen.findByRole('button', { name: 'All · 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Needs attention · 1' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('Nothing needs attention', async () => {
    const user = userEvent.setup();
    fixtures.boards[COMING] = withStatuses('green', 'green');
    await renderBoard();

    await user.click(await screen.findByRole('button', { name: 'Needs attention · 0' }));

    expect(screen.getByText(en.overview.nothingNeedsAttention)).toBeInTheDocument();
  });
});

/** The one tile shown at the coming meeting, after the board has loaded. */
async function onlyTile(entry: BoardMetric, language: Language = 'en'): Promise<HTMLElement> {
  fixtures.boards[COMING] = board('2026-10-14', { metrics: [entry] });
  await renderBoard(language);
  return findTile(entry.metric.name);
}

const chipOf = (tileItem: HTMLElement) => tileItem.querySelector('.MuiChip-root')!;

describe("a tile's status chip", () => {
  it('The chip names the status', async () => {
    const named = (name: string) => definition({ id: `metric-${name}`, name });
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: [
        tile({ metric: named('Judged') }),
        tile({ metric: named('Missing'), value: null, status: 'no_data' }),
        tile({ metric: named('Unjudged'), threshold: null, status: 'no_threshold' }),
      ],
    });
    await renderBoard();

    expect(chipOf(await findTile('Judged'))).toHaveTextContent(/^Amber$/);
    expect(chipOf(await findTile('Missing'))).toHaveTextContent(/^No value$/);
    expect(chipOf(await findTile('Unjudged'))).toHaveTextContent(/^No threshold$/);
  });

  it('A colour set by hand is said in the chip', async () => {
    const tileItem = await onlyTile(tile({ set_by_hand: true, manual_status: 'amber' }));

    expect(chipOf(tileItem)).toHaveTextContent('Amber · by hand');
  });

  it.each([
    ['en', 'Target ≥ 99.50 % · “Cluster restart”'],
    ['pl', 'Cel ≥ 99,50 % · „Cluster restart”'],
  ] as const)('The tile names the target and the comment (%s)', async (language, text) => {
    const tileItem = await onlyTile(
      tile({
        metric: definition({ decimals: 2 }),
        threshold: threshold({ target_value: '99.5', green_pct: '0', amber_pct: '5' }),
        comment: 'Cluster restart',
      }),
      language,
    );

    expect(tileItem).toHaveTextContent(text);
  });

  it("A RAG metric's tile shows its comment", async () => {
    const tileItem = await onlyTile(ragTile({ comment: 'Supplier two weeks late' }));

    expect(chipOf(tileItem)).toHaveTextContent('Amber');
    expect(tileItem).toHaveTextContent('“Supplier two weeks late”');
    expect(tileItem).not.toHaveTextContent('Target');
  });

  it("A project's metric on the board", async () => {
    const tileItem = await (async () => {
      fixtures.boards[COMING] = board('2026-10-14', {
        metrics: [
          tile({
            metric: definition({
              name: 'Budget consumed',
              project: { id: 'prj-1', code: 'PRJ-042', name: 'Billing rewrite', active: true },
            }),
          }),
        ],
      });
      await renderBoard();
      return findTile('PRJ-042 · Budget consumed');
    })();

    expect(within(tileItem).getByText('PRJ-042')).toHaveStyle({
      fontFamily: 'var(--ds-fontFamilyCode)',
    });
  });
});

describe("a RAG metric's tile", () => {
  /** The large figure: what stands under the name and the chip. */
  const figure = (tileItem: HTMLElement) =>
    tileItem.querySelector('.MuiTypography-display')!.textContent;

  it('A red tile in Polish', async () => {
    const tileItem = await onlyTile(ragTile({ rag: 'red', status: 'red' }), 'pl');

    expect(figure(tileItem)).toBe('Czerwony');
  });

  it('No status yet', async () => {
    const tileItem = await onlyTile(ragTile({ rag: null, status: 'no_data', comment: null }));

    expect(figure(tileItem)).toBe('—');
  });
});

describe("a tile's change since the previous meeting", () => {
  const change = (tileItem: HTMLElement) => tileItem.querySelector('[data-change]')!;

  it('The change since the previous meeting is shown', async () => {
    const tileItem = await onlyTile(
      tile({
        metric: definition({ decimals: 2 }),
        value: '99.4',
        change: '-0.4',
        improvement: false,
      }),
    );

    expect(change(tileItem)).toHaveAttribute('data-change', 'down');
    expect(change(tileItem)).toHaveTextContent('−0.40 pp since the previous');
  });

  it('No change is said in words', async () => {
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: [
        tile({ change: '0', improvement: null }),
        ragTile({ previous_rag: 'amber', improvement: null }),
      ],
    });
    await renderBoard();

    for (const name of ['Revenue', 'Health']) {
      const line = change(await findTile(name));
      expect(line).toHaveAttribute('data-change', 'flat');
      expect(line).toHaveTextContent(/^no change since the previous$/);
    }
  });

  it("A RAG metric's change names the earlier status", async () => {
    const tileItem = await onlyTile(ragTile());

    expect(change(tileItem)).toHaveAttribute('data-change', 'up');
    expect(change(tileItem)).toHaveTextContent('was Red');
  });

  it('Better or worse is said in words', async () => {
    const tileItem = await onlyTile(
      tile({
        metric: definition({ unit: 'h', direction: 'lower_is_better' }),
        change: '-1.8',
        improvement: true,
      }),
    );

    expect(tileItem).toHaveAccessibleName(/−1\.8\sh since the previous, better/);
    // Beside the arrow, not seen: the arrow has no colour to say it.
    expect(within(tileItem).getByText(', better')).toHaveClass('visually-hidden');
  });

  it('Nothing to compare', async () => {
    const tileItem = await onlyTile(tile({ previous: null, change: null, improvement: null }));

    expect(change(tileItem)).toHaveTextContent(en.tile.nothingToCompare);
  });

  it('A tile without a value names who records it', async () => {
    const user = userEvent.setup();
    const owner = { id: 'emp-ewa', email: 'ewa@example.com', display_name: 'Ewa Nowak' };
    const tileItem = await onlyTile(
      tile({ metric: definition({ owner }), value: null, status: 'no_data', change: null }),
    );
    expect(tileItem).toHaveTextContent('—');
    expect(tileItem).toHaveTextContent('Recorded by: Ewa Nowak');

    await user.click(screen.getByRole('switch', { name: en.meetingBar.hideNames }));

    expect(tileItem).not.toHaveTextContent('Ewa Nowak');
  });
});

describe("a tile opens the metric's detail", () => {
  it('The tile opens the detail', async () => {
    const user = userEvent.setup();
    await renderBoard();
    const tileItem = await findTile('Revenue');

    tileItem.focus();
    await user.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Revenue' });
    expect(await within(dialog).findByText('Ahead of plan')).toBeInTheDocument();
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(tileItem).toHaveFocus();
  });
});

describe('the recording view has its own address', () => {
  const view = () => screen.findByRole('region', { name: /Values at the meeting on/ });
  const queryView = () => screen.queryByRole('region', { name: /Values at the meeting on/ });

  it('The recording view survives a reload', async () => {
    const user = userEvent.setup();
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?meeting=m-2026-10-07`);
    await user.click(await screen.findByRole('button', { name: en.board.record }));
    const reloaded = `/teams/${TEAM_ID}?${address().toString()}`;
    cleanup();

    await renderBoard('en', { email: MEMBER }, reloaded);

    expect(await view()).toBeInTheDocument();
    expect(meetingShown()).toBe('m-2026-10-07');
    expect(screen.getByRole('button', { name: en.board.showTiles })).toBeInTheDocument();
  });

  it('Closing the recording view updates the address', async () => {
    const user = userEvent.setup();
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?meeting=${COMING}&mode=record`);
    await view();

    await user.click(screen.getByRole('button', { name: en.board.showTiles }));

    await waitFor(() => expect(address().get('mode')).toBeNull());
    expect(address().get('meeting')).toBe(COMING);
    expect(queryView()).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: en.board.record })).toBeInTheDocument();
  });

  it('keeps the recording view open when moving between meetings', async () => {
    const user = userEvent.setup();
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?meeting=${COMING}&mode=record`);
    await view();

    await user.click(screen.getByRole('button', { name: en.board.previousMeeting }));

    expect(address().get('meeting')).toBe('m-2026-10-07');
    expect(address().get('mode')).toBe('record');
  });

  it('ignores a recording mode asked of another view', async () => {
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?view=archived&mode=record`);

    expect(await screen.findByRole('tab', { name: /^Archive/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(queryView()).not.toBeInTheDocument();
  });

  it('leaves the problems and tasks out while the values are listed', async () => {
    const user = userEvent.setup();
    await renderBoard();
    expect(await screen.findByRole('complementary', { name: en.items.listsLabel })).toBeVisible();

    await user.click(await screen.findByRole('button', { name: en.board.record }));

    await view();
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});

describe('names can be hidden across the board', () => {
  const hideNames = () => screen.getByRole('switch', { name: en.meetingBar.hideNames });
  const tab = (name: RegExp) => screen.getByRole('tab', { name });
  /** Everyone the fixtures name: the members, the respondents, those who have not answered. */
  const PEOPLE = [
    MEMBER_NAME,
    ...SEVEN_ANSWERS.map((answer) => answer.display_name),
    ...FOUR_MISSING.map((member) => member.display_name),
  ];
  /** Everyone the page names, by display name or address; the header's leader included. */
  const namesShown = () => {
    const text = document.body.textContent ?? '';
    return [
      ...[LEADER_NAME, ...PEOPLE].filter((name) => text.includes(name)),
      ...(text.match(/[\w.]+@example\.com/g) ?? []),
    ];
  };
  // The fixture's answers quote their author; what a member writes is not hidden, only who.
  const anonymousTexts = SEVEN_ANSWERS.map((answer) => ({
    ...answer,
    positive: 'Calm week',
    negative: 'Flaky builds',
    better: 'Fewer interruptions',
  }));

  beforeEach(() => {
    fixtures.pulse = {
      [COMING]: pulseResults(COMING, { answers: anonymousTexts }),
      'm-2026-10-21': pulseResults('m-2026-10-21', { answers: anonymousTexts }),
    };
    // A coming meeting at which Anna owes a value and four members an answer.
    const owner = { id: 'emp-anna', email: LEADER, display_name: LEADER_NAME };
    fixtures.boards[COMING] = board('2026-10-14', {
      metrics: [tile({ metric: definition({ owner }), value: null, status: 'no_data' })],
      completeness: {
        recorded: 0,
        total: 1,
        missing: [
          { metric_id: 'metric-revenue', name: 'Revenue', project: null, product: null, owner },
        ],
        owing: 5,
      },
    });
    fixtures.items = noItems();
    fixtures.items.problems.active = [
      problem({
        responsible: { employee_id: 'emp-anna', email: LEADER, display_name: LEADER_NAME },
      }),
    ];
  });

  /** The board's pulse check view of the coming meeting, with every name in. */
  async function openPulse() {
    const user = userEvent.setup();
    await renderBoard('en', { email: MEMBER }, `/teams/${TEAM_ID}?view=pulse`);
    await screen.findByRole('region', { name: en.pulse.answersHeading });
    return user;
  }

  it('Names are hidden', async () => {
    const user = await openPulse();

    await user.click(hideNames());

    const rows = within(screen.getByRole('region', { name: en.pulse.answersHeading }))
      .getAllByRole('row')
      .slice(1);
    expect(rows.map((row) => within(row).getByRole('rowheader').textContent)).toEqual(
      [1, 2, 3, 4, 5, 6, 7].map((n) => `Person ${n}`),
    );
    expect(screen.getByRole('region', { name: en.pulse.answeredLabel })).toHaveTextContent(
      'Answers missing: 4',
    );
    expect(namesShown()).toEqual([]);
  });

  it('Hidden names stay hidden across views', async () => {
    const user = await openPulse();
    expect(namesShown()).not.toEqual([]);
    await user.click(hideNames());
    expect(namesShown()).toEqual([]);

    // To the metrics: the readiness panel, the tile without a value, the recording list, the problem.
    await user.click(tab(/^Board$/));
    await user.click(await screen.findByRole('button', { name: /^5 people have not/ }));
    await screen.findByText('Builds are flaky');
    expect(hideNames()).toBeChecked();
    expect(namesShown()).toEqual([]);
    await user.click(screen.getByRole('button', { name: en.board.record }));
    await screen.findByText(new RegExp(en.recording.missing));
    expect(namesShown()).toEqual([]);

    // The archive, and back to the pulse check.
    await user.click(tab(/^Archive/));
    await screen.findByText(en.archive.empty);
    expect(namesShown()).toEqual([]);
    await user.click(tab(/^Pulse Check/));
    await screen.findByRole('region', { name: en.pulse.answersHeading });
    expect(namesShown()).toEqual([]);

    // On to the next meeting.
    await user.click(screen.getByRole('button', { name: en.board.nextMeeting }));
    await waitFor(() => expect(meetingShown()).toBe('m-2026-10-21'));
    await screen.findByRole('region', { name: en.pulse.answersHeading });
    expect(hideNames()).toBeChecked();
    expect(namesShown()).toEqual([]);
  });

  it('The readiness panel and the item lists name no one', async () => {
    const user = userEvent.setup();
    await renderBoard();
    await user.click(await screen.findByRole('button', { name: /^5 people have not/ }));
    await screen.findByText('Hania');
    expect(screen.getByRole('button', { name: en.readiness.copy })).toBeInTheDocument();

    await user.click(hideNames());

    expect(
      screen.getByRole('button', { name: '5 people have not handed in their data yet' }),
    ).toBeInTheDocument();
    expect(screen.getByText('4 members have not answered')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: en.readiness.copy })).toBeNull();
    expect(screen.getByText('Builds are flaky')).toBeInTheDocument();
    expect(namesShown()).toEqual([]);
  });

  it('The metric detail names no one', async () => {
    const user = userEvent.setup();
    fixtures.trend = {
      ...TREND,
      corrections: [
        {
          id: 'c-1',
          meeting_id: 'm-2026-08-26',
          old_value: '90',
          old_manual_status: null,
          old_rag: null,
          old_comment: null,
          new_value: '91',
          new_manual_status: null,
          new_rag: null,
          new_comment: null,
          reason: 'Late invoice booked',
          corrected_by_email: MEMBER,
          corrected_by_display_name: MEMBER_NAME,
          corrected_at: '2026-09-10T09:00:00Z',
        },
      ],
    };
    await renderBoard();
    await user.click(await findTile('Revenue'));
    const dialog = await screen.findByRole('dialog', { name: 'Revenue' });
    await within(dialog).findByText(/Late invoice booked/);
    await within(dialog).findAllByText(new RegExp(LEADER_NAME));
    expect(dialog).toHaveTextContent(MEMBER_NAME);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(hideNames());
    await user.click(await findTile('Revenue'));

    const hidden = await screen.findByRole('dialog', { name: 'Revenue' });
    await within(hidden).findByText(/Late invoice booked/);
    expect(namesShown()).toEqual([]);
  });

  it('Leaving the board forgets the switch', async () => {
    const user = userEvent.setup();
    await renderWithLanguage(
      <Routes>
        <Route path="/teams/:teamId" element={<BoardPage />} />
        <Route
          path="/teams/:teamId/meetings"
          element={<Link to={`/teams/${TEAM_ID}`}>To the board</Link>}
        />
      </Routes>,
      'en',
      { route: `/teams/${TEAM_ID}`, auth: { email: MEMBER } },
    );
    await screen.findByText('Builds are flaky');
    await user.click(hideNames());
    expect(namesShown()).toEqual([]);

    await user.click(tab(/^Meetings$/));
    await user.click(screen.getByRole('link', { name: 'To the board' }));

    await screen.findByText('Builds are flaky');
    expect(hideNames()).not.toBeChecked();
    await waitFor(() => expect(namesShown()).toContain(LEADER_NAME));
  });
});

describe('"Only mine" belongs to the visit', () => {
  beforeEach(() => {
    // jsdom has no scrolling; an address that names a list asks for it.
    Element.prototype.scrollIntoView = vi.fn();
  });

  const mine = (name: string) => screen.getByRole('button', { name });
  const bothPressed = () =>
    [en.items.mineToggle_problem, en.items.mineToggle_task].map((name) =>
      mine(name).getAttribute('aria-pressed'),
    );

  it('The toggle starts off', async () => {
    const user = userEvent.setup();
    await renderBoard();
    await user.click(mine(en.items.mineToggle_task));
    expect(bothPressed()).toEqual(['false', 'true']);
    cleanup();

    await renderBoard();

    expect(bothPressed()).toEqual(['false', 'false']);
  });

  it("The dashboard's All my items turns it on", async () => {
    await renderBoard(
      'en',
      { email: MEMBER },
      { pathname: `/teams/${TEAM_ID}`, hash: '#problems', state: { mine: true } },
    );

    expect(bothPressed()).toEqual(['true', 'true']);
    // Taken out of the history entry, which the browser keeps over a reload.
    await waitFor(() =>
      expect(screen.getByTestId('location-state').textContent).not.toContain('mine'),
    );
  });
});
