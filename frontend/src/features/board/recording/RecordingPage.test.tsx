/**
 * The recording view. One test per scenario of its requirements in
 * specs/metric-values/spec.md, of a RAG metric's row in specs/rag-metrics and
 * of "Derive in the recording view" in specs/derived-metrics.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { renderWithLanguage } from '../../../test/render';
import { en } from '../../../i18n/en';
import { pl } from '../../../i18n/pl';
import { formatMeetingDate } from '../../../i18n/format';
import type { Language } from '../../../i18n/languages';
import type { BoardMetric, DerivedValue, MetricDefinition } from '../../../api/metrics';
import { BoardPage } from '../BoardPage';
import {
  ADMIN,
  board,
  definition,
  errorResponse,
  jsonResponse,
  LEADER,
  LEADER_NAME,
  MEETINGS,
  MEMBER,
  MONDAY,
  RAG_TYPE,
  ragDefinition,
  ragTile,
  serveBoard,
  TEAM_ID,
  threshold,
  tile,
  TREND,
  writesOf,
  type Fixtures,
} from '../boardFixture';
import { RecordingPage } from './RecordingPage';

const COMING = 'm-2026-10-14';
const HELD = 'm-2026-10-07';
const FROZEN = 'm-2026-09-30';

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

function Address() {
  const { pathname, search } = useLocation();
  return <output data-testid="address">{pathname + search}</output>;
}

type Auth = { email?: string; isAdmin?: boolean };

async function openAt(address: string, language: Language = 'en', auth: Auth = { email: MEMBER }) {
  await renderWithLanguage(
    <>
      <Address />
      <Routes>
        <Route path="/teams/:teamId" element={<BoardPage />} />
        <Route path="/teams/:teamId/recording" element={<RecordingPage />} />
      </Routes>
    </>,
    language,
    { route: `/teams/${TEAM_ID}${address}`, auth },
  );
  // The first render of a file is the slow one under a full run.
  await screen.findByRole('heading', { level: 1 }, { timeout: 5000 });
}

const strings = (language: Language) => (language === 'pl' ? pl : en).recording;
const filterButton = (caption: string) =>
  screen.getByRole('button', { name: new RegExp(`^${caption.split(' ·')[0]!} ·`) });

/** The recording view of a meeting with every metric listed. */
async function openRecording(
  language: Language = 'en',
  auth: Auth = { email: MEMBER },
  meetingId = COMING,
) {
  const user = userEvent.setup();
  await openAt(`/recording?meeting=${meetingId}`, language, auth);
  const all = await screen.findByRole('button', {
    name: new RegExp(`^${strings(language).all.split(' ·')[0]!} ·`),
  });
  if (all.getAttribute('aria-pressed') !== 'true') await user.click(all);
  return user;
}

/** The chip a metric's status is chosen from. */
const statusChip = (metric: string) =>
  screen.getByRole('button', { name: new RegExp(`^Status: ${metric},`) });

async function chooseStatus(user: UserEvent, metric: string, option: string) {
  await user.click(statusChip(metric));
  await user.click(await screen.findByRole('menuitemradio', { name: option }));
  await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
}

const valueField = (metric: string) => screen.getByRole('textbox', { name: `Value: ${metric}` });
const commentField = (metric: string) =>
  screen.getByRole('textbox', { name: `Comment: ${metric}` });
const rowOf = (metric: RegExp) =>
  within(screen.getByRole('table')).getByRole('row', { name: metric });
const address = () => screen.getByTestId('address').textContent;

/** The table's column headers, the head row's only: a group's heading spans them all. */
function columnHeaders(table: HTMLElement): HTMLElement[] {
  const [head] = within(table).getAllByRole('rowgroup');
  return within(head!).getAllByRole('columnheader');
}

function lastWrite(): { url: string; body: unknown } {
  const [url, init] = writesOf(fetchMock).at(-1) ?? ['', {}];
  return { url, body: JSON.parse(String(init.body)) };
}

/** A metric of its own name, owned by an email or by no one. */
function owned(name: string, email: string | null, over: Partial<BoardMetric> = {}): BoardMetric {
  return tile({
    metric: definition({
      id: `metric-${name}`,
      name,
      owner: email === null ? null : { id: `emp-${email}`, email, display_name: email },
    }),
    ...over,
  });
}

const EMPTY = { value: null, status: 'no_data', change: null, improvement: null } as const;

/** The coming meeting's board, with what is missing worked out as the server does. */
function meetingOf(metrics: BoardMetric[], date = '2026-10-14') {
  const missing = metrics
    .filter((entry) => entry.value === null && entry.rag === null)
    .map(({ metric }) => ({
      metric_id: metric.id,
      name: metric.name,
      project: metric.project,
      product: metric.product,
      owner: metric.owner,
    }));
  return board(date, {
    metrics,
    completeness: {
      recorded: metrics.length - missing.length,
      total: metrics.length,
      missing,
      owing: new Set(missing.flatMap(({ owner }) => (owner ? [owner.email] : []))).size,
    },
  });
}

/** Serves each save by putting its value on the board, as the server would. */
function recordOnSave(metrics: BoardMetric[]) {
  let current = metrics;
  fixtures.boards[COMING] = meetingOf(current);
  fixtures.write = () => {
    const { url, body } = lastWrite();
    const { value } = body as { value: string | null };
    current = current.map((entry) =>
      url.endsWith(`/${entry.metric.id}`) ? { ...entry, value, status: 'green' } : entry,
    );
    fixtures.boards[COMING] = meetingOf(current);
    return jsonResponse({});
  };
}

describe('the recording view has its own address', () => {
  it('The recording view is opened from its address', async () => {
    // Monday the 12th: next Wednesday's meeting is the 14th.
    await openAt(`/recording?meeting=${COMING}`);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Values for the meeting on Wed 14.10.2026, 13:00',
    );
    expect(await screen.findByRole('textbox', { name: 'Value: Revenue' })).toBeEnabled();
  });

  it('The recording view survives a reload', async () => {
    await openAt(`/recording?meeting=${HELD}`);
    const reloaded = address()!.replace(`/teams/${TEAM_ID}`, '');
    cleanup();

    await openAt(reloaded);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('07.10.2026');
  });

  it.each([`?meeting=${HELD}&mode=record`, `?meeting=${HELD}#readiness`])(
    "The board's earlier address leads to the recording view: %s",
    async (earlier) => {
      await openAt(earlier);

      expect(await screen.findByRole('heading', { level: 1, name: /07\.10\.2026/ })).toBeVisible();
      expect(address()).toBe(`/teams/${TEAM_ID}/recording?meeting=${HELD}`);
    },
  );
});

describe('the recording view', () => {
  it('A number is typed in the Polish format', async () => {
    const user = await openRecording('pl');

    const field = screen.getByRole('textbox', { name: 'Wartość: Revenue' });
    await user.clear(field);
    await user.type(field, '95,3');
    await user.tab();

    expect(lastWrite()).toEqual({
      url: `/api/teams/${TEAM_ID}/meetings/${COMING}/values/metric-revenue`,
      body: { value: '95.3', manual_status: null, comment: null },
    });
    expect(await screen.findByText(pl.recording.saved)).toBeInTheDocument();
    expect(field).toHaveValue('95,3');
  });

  it('A hidden metric is recorded', async () => {
    fixtures.boards[COMING] = meetingOf([
      tile(),
      tile({
        metric: definition({ id: 'metric-staff', name: 'Staff', unit: '', hidden: true }),
        ...EMPTY,
      }),
    ]);
    const user = await openRecording();

    expect(statusChip('Staff')).toBeInTheDocument();
    expect(commentField('Staff')).toBeInTheDocument();
    await user.type(valueField('Staff'), '412');
    await user.tab();

    expect(lastWrite()).toEqual({
      url: `/api/teams/${TEAM_ID}/meetings/${COMING}/values/metric-staff`,
      body: { value: '412', manual_status: null, comment: null },
    });
  });

  it('A frozen meeting is read-only', async () => {
    fixtures.boards[FROZEN] = board('2026-09-30', { metrics: [tile({ comment: 'Late invoice' })] });
    await openAt(`/recording?meeting=${FROZEN}`);

    expect(await screen.findByText(en.recording.frozenTitle)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(rowOf(/Revenue/)).toHaveTextContent('90.0%');
    expect(rowOf(/Revenue/)).toHaveTextContent('Late invoice');
  });

  it('The fields line up in columns', async () => {
    fixtures.boards[COMING] = meetingOf([
      tile(),
      tile({ metric: definition({ id: 'lead', name: 'Lead time', unit: 'working days' }) }),
    ]);
    await openRecording();

    const table = screen.getByRole('table');
    expect(columnHeaders(table).map((header) => header.textContent)).toEqual([
      en.recording.metricColumn,
      en.recording.value,
      en.recording.status,
      en.recording.comment,
      en.recording.stateColumn,
    ]);
    for (const name of ['Revenue', 'Lead time']) {
      const [value, status, comment] = within(rowOf(new RegExp(name))).getAllByRole('cell');
      expect(value).toContainElement(valueField(name));
      expect(status).toContainElement(statusChip(name));
      expect(comment).toContainElement(commentField(name));
    }
  });

  it('Each field is named after its metric', async () => {
    fixtures.boards[COMING] = meetingOf([
      tile(),
      tile({ metric: definition({ id: 'nps', name: 'NPS', unit: '' }) }),
    ]);
    await openRecording('pl');

    for (const name of ['Revenue', 'NPS']) {
      expect(screen.getByRole('textbox', { name: `Wartość: ${name}` })).toBeInTheDocument();
      expect(statusChip(name)).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: `Komentarz: ${name}` })).toBeInTheDocument();
    }
    // The bare captions stand in the column headers, not on every row.
    for (const caption of [pl.recording.value, pl.recording.comment]) {
      expect(screen.getAllByText(caption, { exact: true })).toHaveLength(1);
    }
  });

  it('A frozen meeting uses the same columns', async () => {
    await openAt(`/recording?meeting=${FROZEN}`);

    expect(columnHeaders(await screen.findByRole('table'))).toHaveLength(5);
    const [value, status] = within(rowOf(/Revenue/)).getAllByRole('cell');
    expect(value).toHaveTextContent('90.0');
    expect(status).toHaveTextContent(en.status.amber);
  });

  it('A narrow screen stacks each metric', async () => {
    // The stylesheet names each cell from this; the layout itself is held by
    // e2e/record-meeting-metrics.spec.ts at 375 px.
    await openRecording('pl');

    const row = rowOf(/Revenue/);
    expect(within(row).getByRole('rowheader')).toHaveAttribute(
      'data-label',
      pl.recording.metricColumn,
    );
    expect(
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.dataset.label),
    ).toEqual([
      pl.recording.value,
      pl.recording.status,
      pl.recording.comment,
      pl.recording.stateColumn,
    ]);
  });

  it("names a metric's target, where amber begins, its previous value and its owner", async () => {
    fixtures.boards[COMING] = meetingOf([
      tile({
        metric: definition({
          decimals: 2,
          owner: { id: 'emp-anna', email: LEADER, display_name: LEADER_NAME },
        }),
        threshold: threshold({
          target_value: '99.5',
          green_pct: '0',
          amber_pct: '5',
          green_lo: '99.5',
          amber_lo: '94.525',
        }),
        previous: '99.4',
      }),
    ]);
    const user = await openRecording();
    const facts = () => within(rowOf(/Revenue/)).getByRole('rowheader').textContent;

    expect(facts()?.replace(/\u00a0/g, ' ')).toBe(
      `RevenueTarget ≥ 99.50 % · amber from 94.53 % · previously 99.40 % · ${LEADER_NAME}`,
    );
    await user.click(screen.getByRole('switch', { name: en.meetingBar.hideNames }));
    expect(facts()).not.toContain(LEADER_NAME);
  });

  /** Each group body's heading and the metrics listed under it, in order. */
  function listedGroups(): [string, string[]][] {
    const [, ...bodies] = within(screen.getByRole('table')).getAllByRole('rowgroup');
    return bodies.map((body) => [
      within(body).getAllByRole('rowheader')[0]?.textContent ?? '',
      within(body)
        .getAllByRole('textbox', { name: /^Value: / })
        .map((field) => field.getAttribute('aria-label')!.replace('Value: ', '')),
    ]);
  }
  const DELIVERY = { id: 'g-delivery', name: 'Delivery', position: 0 };
  const QUALITY = { id: 'g-quality', name: 'Quality', position: 1 };
  const at = (
    name: string,
    group: typeof DELIVERY | null,
    position: number,
    hidden = false,
  ): BoardMetric =>
    tile({ metric: definition({ id: `metric-${name}`, name, group, position, hidden }) });

  it('The metrics are listed under their groups', async () => {
    fixtures.boards[COMING] = meetingOf([
      at('Morale', null, 0),
      at('Escapes', QUALITY, 1),
      at('Lead time', DELIVERY, 0),
      at('Bugs', QUALITY, 0),
      at('Deploys', DELIVERY, 1),
    ]);
    await openRecording();

    expect(listedGroups()).toEqual([
      ['Delivery', ['Lead time', 'Deploys']],
      ['Quality', ['Bugs', 'Escapes']],
      [en.board.noGroup, ['Morale']],
    ]);
    const heading = screen.getByRole('rowheader', { name: 'Delivery' });
    expect(heading).toHaveAttribute('scope', 'rowgroup');
    expect(heading).toHaveAttribute('colspan', '5');
  });

  it('A hidden metric is listed under its group', async () => {
    fixtures.boards[COMING] = meetingOf([at('Bugs', QUALITY, 0), at('Escapes', QUALITY, 1, true)]);
    await openRecording();

    expect(listedGroups()).toEqual([['Quality', ['Bugs', 'Escapes']]]);
  });

  it('A group with only hidden metrics', async () => {
    fixtures.boards[COMING] = meetingOf([
      at('Lead time', DELIVERY, 0),
      at('Base', QUALITY, 0, true),
    ]);
    await openRecording();

    expect(listedGroups()).toEqual([
      ['Delivery', ['Lead time']],
      ['Quality', ['Base']],
    ]);
  });

  it("A row's message spans the table", async () => {
    const user = await openRecording();
    const row = rowOf(/Revenue/);

    await user.clear(valueField('Revenue'));
    await user.type(valueField('Revenue'), 'ninety');
    await user.tab();

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Enter a number, such as 95.3.');
    expect(row).not.toContainElement(alert);
    expect(alert.closest('tr')!.previousElementSibling).toBe(row);
    expect(alert.closest('td')).toHaveAttribute('colspan', '5');
    expect(valueField('Revenue')).toHaveAccessibleDescription('Enter a number, such as 95.3.');
    expect(valueField('Revenue')).toBeInvalid();
    expect(writesOf(fetchMock)).toEqual([]);
  });

  it('A team without metrics', async () => {
    fixtures.boards[COMING] = meetingOf([]);
    await openAt(`/recording?meeting=${COMING}`, 'en', { email: LEADER });
    expect(
      await screen.findByRole('heading', { name: en.recording.noMetricsTitle }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: en.recording.toSettings })).toHaveAttribute(
      'href',
      `/teams/${TEAM_ID}/metrics`,
    );
    cleanup();

    await openAt(`/recording?meeting=${COMING}`);
    await screen.findByRole('heading', { name: en.recording.noMetricsTitle });
    expect(screen.queryByRole('link', { name: en.recording.toSettings })).not.toBeInTheDocument();
  });

  it('saves nothing when a field is left unchanged', async () => {
    const user = await openRecording();

    await user.click(valueField('Revenue'));
    await user.tab();

    expect(writesOf(fetchMock)).toEqual([]);
  });

  it('says why the server refused a value', async () => {
    fixtures.write = () => errorResponse(422, 'value', 'metric_value.out_of_range');
    const user = await openRecording();

    await user.type(valueField('Revenue'), '1');
    await user.tab();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      en.errors['metric_value.out_of_range'],
    );
  });

  it('offers to try again when the values cannot be loaded', async () => {
    const served = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url: string, init: RequestInit = {}) =>
      url.endsWith('/board') ? Promise.resolve(jsonResponse({}, 500)) : served(url, init),
    );
    const user = userEvent.setup();
    await renderWithLanguage(
      <Routes>
        <Route path="/teams/:teamId/recording" element={<RecordingPage />} />
      </Routes>,
      'en',
      { route: `/teams/${TEAM_ID}/recording`, auth: { email: MEMBER } },
    );
    const alert = await screen.findByRole('alert', undefined, { timeout: 10_000 });
    expect(alert).toHaveTextContent(en.recording.loadFailed);
    fetchMock.mockImplementation(served);

    await user.click(within(alert).getByRole('button', { name: en.home.retry }));

    expect(await screen.findByRole('table')).toBeInTheDocument();
  }, 15_000);
});

describe("the recording view's fields", () => {
  it('A status is set by hand with the toggle', async () => {
    const user = await openRecording();

    await chooseStatus(user, 'Revenue', en.status.red);
    await user.type(commentField('Revenue'), 'Release slipped');
    await user.tab();

    expect(lastWrite().body).toEqual({
      value: '90',
      manual_status: 'red',
      comment: 'Release slipped',
    });
    expect(statusChip('Revenue')).toHaveTextContent('Red · by hand');
  });

  it('The list defaults to Automatic', async () => {
    const user = await openRecording();

    await user.click(statusChip('Revenue'));

    const options = await screen.findAllByRole('menuitemradio');
    expect(options.map((option) => option.textContent)).toEqual([
      en.recording.automatic,
      en.status.green,
      en.status.amber,
      en.status.red,
    ]);
    expect(options.map((option) => option.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
  });

  it('The colours are shown in colour', async () => {
    const user = await openRecording();

    await user.click(statusChip('Revenue'));

    for (const [name, role] of [
      [en.status.green, 'Success'],
      [en.status.amber, 'Warning'],
      [en.status.red, 'Error'],
    ] as const) {
      const option = await screen.findByRole('menuitemradio', { name });
      expect(option.querySelector('svg')).toHaveClass(`MuiSvgIcon-color${role}`);
    }
  });

  it('Automatic clears a status set by hand', async () => {
    fixtures.boards[COMING] = meetingOf([
      tile({ manual_status: 'red', set_by_hand: true, status: 'red', comment: 'Slipped' }),
    ]);
    const user = await openRecording();
    expect(statusChip('Revenue')).toHaveTextContent('Red · by hand');

    await chooseStatus(user, 'Revenue', en.recording.automatic);

    expect(lastWrite().body).toEqual({ value: '90', manual_status: null, comment: 'Slipped' });
  });

  it('The number field fits ten characters', async () => {
    await openRecording();

    expect(valueField('Revenue')).toHaveAttribute('size', '10');
  });

  it('A colour set by hand waits for its comment', async () => {
    const user = await openRecording();

    await chooseStatus(user, 'Revenue', en.status.red);

    expect(writesOf(fetchMock)).toEqual([]);
    expect(screen.getByRole('alert')).toHaveTextContent(en.recording.commentNeeded);
    expect(commentField('Revenue')).toBeInvalid();
    expect(commentField('Revenue')).toHaveAttribute('placeholder', en.recording.commentRequired);
  });
});

describe('the recording view is filtered', () => {
  const listed = () =>
    screen
      .queryAllByRole('textbox', { name: /^Value: / })
      .map((field) => field.getAttribute('aria-label')!.replace('Value: ', ''));
  const captions = () =>
    within(screen.getByRole('group', { name: en.recording.filterLabel }))
      .getAllByRole('button')
      .map((button) => button.textContent);

  it('An owner starts on their own metrics', async () => {
    fixtures.boards[COMING] = meetingOf([
      owned('A', MEMBER),
      owned('B', MEMBER, EMPTY),
      owned('C', LEADER),
      ...['D', 'E', 'F', 'G'].map((name) => owned(name, LEADER, EMPTY)),
    ]);
    await openAt(`/recording?meeting=${COMING}`);
    await screen.findByRole('table');

    expect(listed()).toEqual(['A', 'B']);
    expect(captions()).toEqual(['Mine · 2', 'Missing · 5', 'All · 7']);
  });

  it('Someone who owns nothing starts on what is missing', async () => {
    fixtures.boards[COMING] = meetingOf([
      owned('A', LEADER),
      ...['B', 'C', 'D'].map((name) => owned(name, LEADER, EMPTY)),
    ]);
    await openAt(`/recording?meeting=${COMING}`);
    await screen.findByRole('table');

    expect(listed()).toEqual(['B', 'C', 'D']);
  });

  it('A recorded row does not vanish', async () => {
    recordOnSave([owned('A', LEADER, EMPTY), owned('B', LEADER, EMPTY)]);
    const user = userEvent.setup();
    await openAt(`/recording?meeting=${COMING}`);

    await user.type(await screen.findByRole('textbox', { name: 'Value: A' }), '5');
    await user.tab();

    await waitFor(() => expect(captions()).toContain('Missing · 1'));
    expect(listed()).toEqual(['A', 'B']);
    // Chosen again, the filter lists what is missing now.
    await user.click(filterButton(en.recording.all));
    await user.click(filterButton(en.recording.missing));
    expect(listed()).toEqual(['B']);
  });

  it('keeps a row that holds something unsaved whatever is chosen', async () => {
    fixtures.boards[COMING] = meetingOf([owned('A', MEMBER), owned('B', LEADER, EMPTY)]);
    const user = await openRecording();
    await user.type(valueField('A'), 'x');

    await user.click(filterButton(en.recording.missing));

    expect(listed()).toEqual(['A', 'B']);
    expect(valueField('A')).toHaveValue('90x');
  });

  it('A meeting that takes no values has no missing filter', async () => {
    await openAt(`/recording?meeting=${FROZEN}`);
    await screen.findByRole('table');

    expect(captions()).toEqual(['Mine · 0', 'All · 1']);
    expect(filterButton(en.recording.all)).toHaveAttribute('aria-pressed', 'true');
  });

  it('says so when no metric is the viewer’s', async () => {
    const user = await openRecording();

    await user.click(filterButton(en.recording.mine));

    expect(screen.getByText(en.recording.noneMine)).toBeInTheDocument();
  });
});

describe('finishing the recording', () => {
  const done = () => screen.getByRole('button', { name: en.recording.done });

  it('Done says what was recorded', async () => {
    recordOnSave(['A', 'B', 'C'].map((name) => owned(name, LEADER, EMPTY)));
    const user = await openRecording();

    await user.type(valueField('A'), '1');
    await user.type(valueField('B'), '2');
    // Straight from the field: the save under way is waited for.
    await user.click(done());

    expect(await screen.findByText('2 values recorded. 1 is still missing.')).toBeInTheDocument();
    expect(address()).toBe(`/teams/${TEAM_ID}?meeting=${COMING}`);
    expect(screen.getByRole('link', { name: en.recording.goBack })).toHaveAttribute(
      'href',
      `/teams/${TEAM_ID}/recording?meeting=${COMING}`,
    );
    expect(writesOf(fetchMock)).toHaveLength(2);
  });

  it('Done with nothing recorded', async () => {
    const user = await openRecording();

    await user.click(done());

    await screen.findByRole('tab', { name: en.teamHeader.board });
    expect(screen.queryByText(/recorded\./)).not.toBeInTheDocument();
  });

  it('Done does not lose an unsaved row', async () => {
    const user = await openRecording();
    await user.clear(valueField('Revenue'));
    await user.type(valueField('Revenue'), 'ninety');

    await user.click(done());

    expect(address()).toContain('/recording');
    expect(valueField('Revenue')).toHaveFocus();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('puts the focus on the comment a status waits for', async () => {
    const user = await openRecording();
    await chooseStatus(user, 'Revenue', en.status.red);

    await user.click(done());

    expect(commentField('Revenue')).toHaveFocus();
  });

  it('A reader goes back to the board', async () => {
    await openAt(`/recording?meeting=${FROZEN}`);
    await screen.findByRole('table');

    expect(screen.getByRole('link', { name: en.board.showTiles })).toHaveAttribute(
      'href',
      `/teams/${TEAM_ID}?meeting=${FROZEN}`,
    );
    expect(screen.queryByRole('button', { name: en.recording.done })).not.toBeInTheDocument();
  });
});

describe('a correction starts with its reason', () => {
  const administrator = { email: ADMIN, isAdmin: true };

  it('The fields wait for the reason', async () => {
    const user = await openRecording('en', administrator, FROZEN);
    expect(valueField('Revenue')).toBeDisabled();
    expect(commentField('Revenue')).toBeDisabled();
    expect(statusChip('Revenue')).toBeDisabled();

    await user.type(screen.getByLabelText(en.recording.reasonLabel), 'Late invoice booked');

    expect(valueField('Revenue')).toBeEnabled();
    expect(commentField('Revenue')).toBeEnabled();
    expect(statusChip('Revenue')).toBeEnabled();
  });

  it('A correction is named on its row', async () => {
    fixtures.boards[FROZEN] = board('2026-09-30', { metrics: [tile({ value: '99.8' })] });
    const user = await openRecording('en', administrator, FROZEN);
    await user.type(screen.getByLabelText(en.recording.reasonLabel), 'Wrong export');

    await user.clear(valueField('Revenue'));
    await user.type(valueField('Revenue'), '99.6');
    await user.tab();

    expect(lastWrite().body).toEqual({
      value: '99.6',
      manual_status: null,
      comment: null,
      reason: 'Wrong export',
    });
    expect(await screen.findByText('Corrected: 99.8 → 99.6 · logged')).toBeInTheDocument();
  });
});

describe('the two meetings that take values lead to each other', () => {
  it('The latest held meeting is one step away', async () => {
    const user = await openRecording();

    await user.click(screen.getByRole('link', { name: 'Correct the values of 07.10' }));

    expect(await screen.findByRole('heading', { level: 1, name: /07\.10\.2026/ })).toBeVisible();
    expect(
      await screen.findByRole('link', { name: 'Record the values for 14.10' }),
    ).toHaveAttribute('href', `/teams/${TEAM_ID}/recording?meeting=${COMING}`);
  });
});

/*
 * A RAG metric's row, from specs/rag-metrics: "Recording a RAG value in the
 * recording view", "Red and Amber wait for their comment" and "The meaning of
 * the chosen colour is shown".
 */
describe('a RAG metric in the recording view', () => {
  const URL = `/api/teams/${TEAM_ID}/meetings/${COMING}/values/metric-health`;

  /** Nothing recorded yet this week; red at the previous meeting. */
  function unrecorded(overrides: Partial<BoardMetric> = {}) {
    return ragTile({
      rag: null,
      status: 'no_data',
      comment: null,
      improvement: null,
      improvement_4: null,
      ...overrides,
    });
  }
  /** The reminder, which may follow what the colour means. */
  const waiting = new RegExp(`${en.recording.addComment.replace('.', '\\.')}$`);
  const group = () => screen.getByRole('group', { name: 'RAG status: Health' });
  const press = (user: UserEvent, colour: string) =>
    user.click(within(group()).getByRole('button', { name: colour }));
  const pressed = () =>
    within(group())
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-pressed') === 'true')
      .map((button) => button.textContent);

  async function openRag(entry = unrecorded()) {
    fixtures.boards[COMING] = meetingOf([entry]);
    return openRecording();
  }

  it('Green is recorded at once', async () => {
    const user = await openRag();

    await press(user, 'Green');

    expect(lastWrite()).toEqual({
      url: URL,
      body: { value: null, manual_status: null, rag: 'green', comment: null },
    });
    expect(await screen.findByText(en.recording.saved)).toBeInTheDocument();
  });

  it('The week starts without a status', async () => {
    await openRag();

    expect(pressed()).toEqual([]);
    expect(commentField('Health')).toHaveValue('');
    expect(within(rowOf(/Health/)).getByRole('rowheader')).toHaveTextContent('previously Red');
  });

  it('No Status list', async () => {
    await openRag();

    expect(
      within(group())
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual([en.status.green, en.status.amber, en.status.red]);
    expect(screen.queryByRole('button', { name: /^Status: Health/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Value: Health' })).not.toBeInTheDocument();
  });

  it('Red waits for its comment', async () => {
    const user = await openRag();

    await press(user, 'Red');

    expect(writesOf(fetchMock)).toEqual([]);
    expect(screen.getByText(waiting)).toBeInTheDocument();
    // A reminder at first; put right only once the comment was passed by.
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(commentField('Health'));
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent(
      en.rag.commentNeeded.replace('{{status}}', en.status.red),
    );
    expect(commentField('Health')).toBeInvalid();
    expect(writesOf(fetchMock)).toEqual([]);
  });

  it('The comment completes it', async () => {
    const user = await openRag();
    await press(user, 'Red');

    await user.type(commentField('Health'), 'Supplier is late');
    await user.tab();

    expect(writesOf(fetchMock)).toHaveLength(1);
    expect(lastWrite().body).toEqual({
      value: null,
      manual_status: null,
      rag: 'red',
      comment: 'Supplier is late',
    });
    expect(screen.queryByText(waiting)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('clears the status when the pressed button is pressed again', async () => {
    const user = await openRag(ragTile({ rag: 'green', status: 'green', comment: null }));
    expect(pressed()).toEqual([en.status.green]);

    await press(user, 'Green');

    expect(pressed()).toEqual([]);
    expect(lastWrite().body).toEqual({
      value: null,
      manual_status: null,
      rag: null,
      comment: null,
    });
  });

  it('does not say "Saved" beside a red that waits when an earlier save finishes', async () => {
    const user = await openRag();
    let finish = () => {};
    const served = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url: string, init: RequestInit = {}) =>
      init.method === 'PUT'
        ? new Promise((resolve) => {
            finish = () => resolve(jsonResponse({}));
          })
        : served(url, init),
    );
    await press(user, 'Green');
    await press(user, 'Red');
    const reads = fetchMock.mock.calls.length;

    finish();

    // The board is read again once the save has finished.
    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(reads));
    expect(screen.getByText(waiting)).toBeInTheDocument();
    expect(screen.queryByText(en.recording.saved)).not.toBeInTheDocument();
  });

  it('The meaning is shown while recording', async () => {
    const meaning = 'At risk, the team can recover it';
    const user = await openRag(
      unrecorded({
        metric: ragDefinition({ metric_type: { ...RAG_TYPE, amber_meaning: meaning } }),
      }),
    );
    expect(screen.queryByText(new RegExp(meaning))).not.toBeInTheDocument();

    await press(user, 'Amber');

    const note = screen.getByText(new RegExp(`Amber: ${meaning}`));
    expect(note.closest('td')).toHaveAttribute('colspan', '5');
  });

  it('A colour without a meaning', async () => {
    const user = await openRag();
    const rows = screen.getAllByRole('row').length;

    await press(user, 'Green');

    expect(screen.getAllByRole('row')).toHaveLength(rows);
  });
});

/*
 * "Derive in the recording view", from specs/derived-metrics: a derived
 * metric's number worked out from its sources, filled in and saved as typed.
 */
describe('derive in the recording view', () => {
  const UNITS = ['BPW', 'CKBiR', 'CKI-P', 'CKI-W', 'ODM', 'CKI-S'];
  const NUMBERS = ['90', '97', '87', '83', '105', '101'];
  const PLATFORM = { id: TEAM_ID, name: 'Platform' };
  const CKIP = { id: 'team-ckip', name: 'CKI-P' };

  /** "OTIF E", the mean of its six units on the same board, with no number yet. */
  function otif(derivation: MetricDefinition['derivation'] = mean()) {
    return tile({
      metric: definition({ id: 'metric-otif', name: 'OTIF E', derivation }),
      value: null,
      status: 'no_data',
      change: null,
      improvement: null,
    });
  }

  function mean(): MetricDefinition['derivation'] {
    return {
      kind: 'mean',
      sources: UNITS.map((unit) => ({
        team: PLATFORM,
        metric: { id: `metric-${unit}`, name: `OTIF E: ${unit}`, project: null, product: null },
        weight: null,
      })),
    };
  }

  function derived(): DerivedValue {
    return {
      value: '93.833333',
      kind: 'mean',
      sources: UNITS.map((unit, index) => ({
        team: PLATFORM,
        metric: { id: `metric-${unit}`, name: `OTIF E: ${unit}`, project: null, product: null },
        meeting_id: 'm-2026-10-14',
        date: '2026-10-14',
        value: NUMBERS[index]!,
        previous: null,
        weight: null,
      })),
    };
  }

  beforeEach(() => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', { metrics: [tile(), otif()] });
    fixtures.derive = () => jsonResponse(derived());
  });

  function deriveUrls(): string[] {
    return (fetchMock.mock.calls as [string][])
      .map(([url]) => url)
      .filter((url) => url.endsWith('/derivation'));
  }

  it('deriving fills and saves the number', async () => {
    // Scenario: Deriving fills and saves the number.
    const user = await openRecording();

    await user.click(screen.getByRole('button', { name: 'Derive: OTIF E' }));

    expect(deriveUrls()).toEqual([
      `/api/teams/${TEAM_ID}/meetings/m-2026-10-14/metrics/metric-otif/derivation`,
    ]);
    expect(screen.getByRole('textbox', { name: 'Value: OTIF E' })).toHaveValue('93.833333');
    expect(lastWrite()).toEqual({
      url: `/api/teams/${TEAM_ID}/meetings/m-2026-10-14/values/metric-otif`,
      body: { value: '93.833333', manual_status: null, comment: null },
    });
    expect(await screen.findByText(en.recording.saved)).toBeInTheDocument();
    expect(screen.getByText('Mean of 6: 90 · 97 · 87 · 83 · 105 · 101')).toBeInTheDocument();
  });

  it('derives in Polish, the number and the note formatted for the language', async () => {
    fixtures.derive = () =>
      jsonResponse({
        ...derived(),
        sources: derived().sources.map((source, index) =>
          index === 0 ? { ...source, value: '90.5' } : source,
        ),
      });
    const user = await openRecording('pl', { email: MEMBER }, 'm-2026-10-14');

    await user.click(screen.getByRole('button', { name: 'Wylicz: OTIF E' }));

    expect(screen.getByRole('textbox', { name: 'Wartość: OTIF E' })).toHaveValue('93,833333');
    expect(lastWrite().body).toEqual({ value: '93.833333', manual_status: null, comment: null });
    expect(screen.getByText('Średnia z 6: 90,5 · 97 · 87 · 83 · 105 · 101')).toBeInTheDocument();
  });

  it('Deriving a weighted mean names the weights', async () => {
    // Scenario: Deriving a weighted mean names the weights.
    const WEIGHTS = ['3', '1', '1'];
    const sources = UNITS.slice(0, 3).map((unit, index) => ({
      team: PLATFORM,
      metric: { id: `metric-${unit}`, name: `OTIF E: ${unit}`, project: null, product: null },
      weight: WEIGHTS[index]!,
    }));
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      metrics: [otif({ kind: 'weighted_mean', sources })],
    });
    fixtures.derive = () =>
      jsonResponse({
        value: '90.8',
        kind: 'weighted_mean',
        sources: sources.map((source, index) => ({
          ...source,
          meeting_id: 'm-2026-10-14',
          date: '2026-10-14',
          value: NUMBERS[index]!,
          previous: null,
        })),
      } satisfies DerivedValue);
    const user = await openRecording('pl', { email: MEMBER }, 'm-2026-10-14');

    await user.click(screen.getByRole('button', { name: 'Wylicz: OTIF E' }));

    expect(screen.getByRole('textbox', { name: 'Wartość: OTIF E' })).toHaveValue('90,8');
    expect(lastWrite().body).toEqual({ value: '90.8', manual_status: null, comment: null });
    expect(
      screen.getByText('Średnia ważona z 3: 90 (waga 3) · 97 (waga 1) · 87 (waga 1)'),
    ).toBeInTheDocument();
  });

  it('a derived number can be changed', async () => {
    // Scenario: A derived number can be changed.
    const user = await openRecording();
    await user.click(screen.getByRole('button', { name: 'Derive: OTIF E' }));
    expect(lastWrite().body).toMatchObject({ value: '93.833333' });

    const field = screen.getByRole('textbox', { name: 'Value: OTIF E' });
    await user.clear(field);
    await user.type(field, '95');
    await user.tab();

    expect(lastWrite()).toEqual({
      url: `/api/teams/${TEAM_ID}/meetings/m-2026-10-14/values/metric-otif`,
      body: { value: '95', manual_status: null, comment: null },
    });
    expect(field).toHaveValue('95');
    // The note named the derived numbers, which are no longer the value.
    expect(screen.queryByText(/^Mean of 6:/)).not.toBeInTheDocument();
  });

  it('a missing source is named', async () => {
    // Scenario: A missing source is named.
    fixtures.derive = () =>
      errorResponse(409, `sources[${UNITS.indexOf('CKI-S')}]`, 'derivation.source_missing');
    const user = await openRecording();

    await user.click(screen.getByRole('button', { name: 'Derive: OTIF E' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'OTIF E: CKI-S has no number for that week.',
    );
    expect(screen.getByRole('textbox', { name: 'Value: OTIF E' })).toHaveValue('');
    expect(writesOf(fetchMock)).toEqual([]);
  });

  it('names every missing source, another team’s with its team, and a missing previous meeting', async () => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      metrics: [
        otif({
          kind: 'mean',
          sources: [
            {
              team: CKIP,
              metric: { id: 'metric-otif-etap', name: 'OTIF-Etap', project: null, product: null },
              weight: null,
            },
            {
              team: PLATFORM,
              metric: { id: 'metric-bpw', name: 'OTIF E: BPW', project: null, product: null },
              weight: null,
            },
          ],
        }),
      ],
    });
    fixtures.derive = () =>
      jsonResponse(
        {
          errors: [
            { field: 'sources[0]', code: 'derivation.source_missing', message: 'x' },
            { field: 'sources[1]', code: 'derivation.source_missing', message: 'x' },
          ],
        },
        409,
      );
    const user = await openRecording('pl', { email: MEMBER }, 'm-2026-10-14');

    await user.click(screen.getByRole('button', { name: 'Wylicz: OTIF E' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'OTIF-Etap (CKI-P): brak liczby w tym tygodniu. OTIF E: BPW: brak liczby w tym tygodniu.',
    );

    fixtures.derive = () => errorResponse(409, 'sources[0]', 'derivation.previous_missing');
    await user.click(screen.getByRole('button', { name: 'Wylicz: OTIF E' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'OTIF-Etap (CKI-P): brak liczby na poprzednim spotkaniu zespołu.',
      ),
    );
    expect(writesOf(fetchMock)).toEqual([]);
  });

  it('notes both numbers and both meetings of a change since the previous meeting', async () => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      metrics: [
        otif({
          kind: 'delta',
          sources: [
            {
              team: PLATFORM,
              metric: { id: 'metric-staff', name: 'Zatrudnienie', project: null, product: null },
              weight: null,
            },
          ],
        }),
      ],
    });
    fixtures.derive = () =>
      jsonResponse({
        value: '-4',
        kind: 'delta',
        sources: [
          {
            team: PLATFORM,
            metric: { id: 'metric-staff', name: 'Zatrudnienie', project: null, product: null },
            meeting_id: 'm-2026-10-14',
            date: '2026-10-14',
            value: '391',
            previous: { meeting_id: 'm-2026-09-30', date: '2026-09-30', value: '395' },
            weight: null,
          },
        ],
      } satisfies DerivedValue);
    const user = await openRecording();

    await user.click(screen.getByRole('button', { name: 'Derive: OTIF E' }));

    expect(screen.getByRole('textbox', { name: 'Value: OTIF E' })).toHaveValue('-4');
    expect(lastWrite().body).toEqual({ value: '-4', manual_status: null, comment: null });
    const note = screen.getByText(/^Change: 391 on .* minus 395 on /);
    expect(note).toHaveTextContent(
      `Change: 391 on ${formatMeetingDate('2026-10-14', 'en', '')} minus 395 on ${formatMeetingDate('2026-09-30', 'en', '')}`,
    );
  });

  it('no derive on a metric without a derivation', async () => {
    // Scenario: No Derive on a metric without a derivation.
    await openRecording();

    expect(screen.getAllByRole('button', { name: /^Derive:/ })).toEqual([
      screen.getByRole('button', { name: 'Derive: OTIF E' }),
    ]);
    const revenue = screen.getByRole('row', { name: /Revenue/ });
    expect(within(revenue).queryByRole('button', { name: /Derive/ })).not.toBeInTheDocument();
  });

  it('no derive on a frozen meeting', async () => {
    // Scenario: No Derive on a frozen meeting.
    fixtures.boards['m-2026-09-30'] = board('2026-09-30', { metrics: [tile(), otif()] });
    await openRecording('en', { email: MEMBER }, 'm-2026-09-30');

    expect(screen.getByText(en.recording.frozenTitle)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Derive/ })).not.toBeInTheDocument();
  });

  it('Derive sits beside the number field', async () => {
    await openRecording();

    const field = screen.getByRole('textbox', { name: 'Value: OTIF E' });
    const derive = screen.getByRole('button', { name: 'Derive: OTIF E' });
    // One cell holds both, in a row that does not wrap (its line is held by
    // e2e/record-meeting-metrics.spec.ts).
    expect(field.closest('td')).toContainElement(derive);
  });

  it("Several missing sources fit the row's width", async () => {
    fixtures.derive = () =>
      jsonResponse(
        {
          errors: ['BPW', 'CKBiR', 'CKI-S'].map((unit) => ({
            field: `sources[${UNITS.indexOf(unit)}]`,
            code: 'derivation.source_missing',
            message: 'x',
          })),
        },
        409,
      );
    const user = await openRecording();

    await user.click(screen.getByRole('button', { name: 'Derive: OTIF E' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      'OTIF E: BPW has no number for that week. ' +
        'OTIF E: CKBiR has no number for that week. ' +
        'OTIF E: CKI-S has no number for that week.',
    );
    const row = screen.getByRole('textbox', { name: 'Value: OTIF E' }).closest('tr')!;
    // Under the row and as wide as the table, not in the state column.
    expect(row).not.toContainElement(alert);
    const line = alert.closest('tr')!;
    expect(line.previousElementSibling).toBe(row);
    expect(alert.closest('td')).toHaveAttribute('colspan', '5');
    expect(within(row).getAllByRole('cell').at(-1)).toHaveTextContent('');
  });

  it("notes the numbers used on the row's message line", async () => {
    const user = await openRecording();

    await user.click(screen.getByRole('button', { name: 'Derive: OTIF E' }));

    const note = await screen.findByText('Mean of 6: 90 · 97 · 87 · 83 · 105 · 101');
    const row = screen.getByRole('row', { name: /OTIF E/ });
    expect(row).not.toContainElement(note);
    expect(note.closest('tr')!.previousElementSibling).toBe(row);
    expect(note.closest('td')).toHaveAttribute('colspan', '5');
    // The state column says only whether the row was saved.
    expect(await within(row).findByText(en.recording.saved)).toBeInTheDocument();
  });

  it('derives in an administrator’s correction, the save carrying the reason', async () => {
    fixtures.boards['m-2026-09-30'] = board('2026-09-30', { metrics: [otif()] });
    const user = await openRecording('en', { email: ADMIN, isAdmin: true }, 'm-2026-09-30');

    await user.type(screen.getByLabelText(en.recording.reasonLabel), 'Units corrected');
    await user.click(screen.getByRole('button', { name: 'Derive: OTIF E' }));

    expect(lastWrite()).toEqual({
      url: `/api/teams/${TEAM_ID}/meetings/m-2026-09-30/values/metric-otif`,
      body: {
        value: '93.833333',
        manual_status: null,
        comment: null,
        reason: 'Units corrected',
      },
    });
  });
});
