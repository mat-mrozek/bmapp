/**
 * The readiness panel on the board. One test per scenario of "The readiness
 * panel", "The readiness panel has its own address", "Copy the addresses of
 * those who owe data" and "The panel shows pulse names only to those who may
 * read them" in specs/meeting-readiness/spec.md, then design risk 1.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { BoardPage } from './BoardPage';
import { owingAddresses } from './ReadinessPanel';
import { renderWithLanguage } from '../../test/render';
import { en } from '../../i18n/en';
import { pl } from '../../i18n/pl';
import type { Language } from '../../i18n/languages';
import type { MissingMetric } from '../../api/metrics';
import {
  board,
  definition,
  findTile,
  derivedName,
  jsonResponse,
  LEADER,
  LEADER_NAME,
  MEETINGS,
  MEMBER,
  meetingShown,
  MONDAY,
  pulseResults,
  serveBoard,
  TEAM_ID,
  tile,
  TREND,
  type Fixtures,
} from './boardFixture';

const fetchMock = vi.fn();
let fixtures: Fixtures;

const JAN = 'jan@example.com';
const KASIA = 'kasia@example.com';
const JAN_NAME = 'Jan Kowalski';
const KASIA_NAME = 'Kasia Lis';

function missingMetric(id: string, name: string, owner: string | null): MissingMetric {
  return {
    metric_id: id,
    name,
    project: null,
    product: null,
    owner: owner
      ? {
          id: `emp-${id}`,
          email: owner,
          display_name: owner === LEADER ? LEADER_NAME : derivedName(owner),
        }
      : null,
  };
}

/** The spec's coming meeting: 3 of 5 recorded, NPS owned by Anna, OTIF by no one. */
function comingBoard(owing = 3) {
  return board('2026-10-14', {
    completeness: {
      recorded: 3,
      total: 5,
      missing: [missingMetric('nps', 'NPS', LEADER), missingMetric('otif', 'OTIF', null)],
      owing,
    },
  });
}

/** 4 of 6 answered; Jan and Kasia have not. */
function comingPulse(overrides: Parameters<typeof pulseResults>[1] = {}) {
  return pulseResults('m-2026-10-14', {
    answered: 4,
    members: 6,
    missing: [
      { employee_id: 'emp-jan', email: JAN, display_name: JAN_NAME },
      { employee_id: 'emp-kasia', email: KASIA, display_name: KASIA_NAME },
    ],
    missing_count: 2,
    ...overrides,
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(MONDAY);
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  fixtures = {
    boards: {
      ...Object.fromEntries(MEETINGS.meetings.map((m) => [m.id, board(m.date)])),
      'm-2026-10-14': comingBoard(),
    },
    trend: TREND,
    pulse: { 'm-2026-10-14': comingPulse() },
    write: () => jsonResponse({}),
  };
  serveBoard(fetchMock, fixtures);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function renderBoard(
  query = '',
  auth: { email?: string; isAdmin?: boolean } = { email: MEMBER },
  language: Language = 'en',
) {
  await renderWithLanguage(
    <Routes>
      <Route path="/teams/:teamId" element={<BoardPage />} />
    </Routes>,
    language,
    { route: `/teams/${TEAM_ID}${query}`, auth },
  );
  await screen.findByRole('heading', { level: 1, name: 'Platform' });
}

/** The panel's line, once the board has loaded: a disclosure saying who owes. */
const HEADINGS = /have not handed in|has not handed in|nie przekaza/;

async function findPanel(): Promise<HTMLElement> {
  await screen.findByRole('button', { name: HEADINGS }, { timeout: 5000 });
  return document.getElementById('readiness')!;
}

const summaryOf = (panel: HTMLElement) => within(panel).getByRole('button', { name: HEADINGS });

const queryPanel = () => screen.queryByRole('button', { name: HEADINGS });

/** The panel expanded as a viewer does it, by its line. */
async function expandedPanel(user: UserEvent) {
  const panel = await findPanel();
  await user.click(summaryOf(panel));
  await waitFor(() => expect(summaryOf(panel)).toHaveAttribute('aria-expanded', 'true'));
  return panel;
}

/** The expanded panel once the pulse results have reached it too. */
async function loadedPanel(user: UserEvent) {
  const panel = await expandedPanel(user);
  await waitFor(() => expect(panel).not.toHaveTextContent(en.readiness.pulseLoading));
  return panel;
}

function section(panel: HTMLElement, name: string) {
  return within(panel).getByRole('region', { name });
}

describe('the readiness panel', () => {
  it('The panel is collapsed by default', async () => {
    const user = userEvent.setup();
    await renderBoard();
    const panel = await findPanel();

    expect(summaryOf(panel)).toHaveTextContent('3 people have not handed in their data yet');
    expect(summaryOf(panel)).toHaveAttribute('aria-expanded', 'false');
    expect(within(panel).queryByRole('listitem')).toBeNull();
    await user.click(summaryOf(panel));

    const metrics = within(section(panel, en.readiness.metricsHeading)).getAllByRole('listitem');
    expect(metrics.map((item) => item.textContent)).toEqual([
      `NPS – ${LEADER_NAME}`,
      `OTIF – ${en.readiness.noOwner}`,
    ]);
  });

  it('The panel lists what is missing', async () => {
    const user = userEvent.setup();
    await renderBoard();
    const panel = await loadedPanel(user);

    const metrics = within(section(panel, en.readiness.metricsHeading)).getAllByRole('listitem');
    expect(metrics.map((item) => item.textContent)).toEqual([
      `NPS – ${LEADER_NAME}`,
      `OTIF – ${en.readiness.noOwner}`,
    ]);
    const members = within(section(panel, en.readiness.pulseHeading)).getAllByRole('listitem');
    expect(members.map((item) => item.textContent)).toEqual([JAN_NAME, KASIA_NAME]);
    // Named, not addressed: the addresses are only what the copy button copies.
    expect(panel).not.toHaveTextContent('@');
    expect(panel).toHaveTextContent('3 people have not handed in their data yet');
    // Above the tiles, in the metrics view.
    expect(
      panel.compareDocumentPosition(screen.getByRole('button', { name: /^Revenue/ })) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('the readiness panel names the product', async () => {
    // Scenario: The readiness panel names the product (projects-and-products).
    const user = userEvent.setup();
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      completeness: {
        recorded: 4,
        total: 5,
        missing: [
          {
            ...missingMetric('nps', 'NPS', LEADER),
            product: { id: 'prod-1', name: 'Customer portal', active: true },
          },
        ],
        owing: 1,
      },
    });
    await renderBoard();
    const panel = await expandedPanel(user);

    const metrics = within(section(panel, en.readiness.metricsHeading)).getAllByRole('listitem');
    expect(metrics.map((item) => item.textContent)).toEqual([
      `Customer portal · NPS – ${LEADER_NAME}`,
    ]);
  });

  it('A complete meeting says so', async () => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      completeness: { recorded: 5, total: 5, missing: [], owing: 0 },
    });
    fixtures.pulse!['m-2026-10-14'] = comingPulse({
      answered: 6,
      missing: [],
      missing_count: 0,
    });
    await renderBoard();

    expect(await screen.findByText(en.readiness.complete)).toBeInTheDocument();
    expect(queryPanel()).toBeNull();
    expect(screen.queryByRole('button', { name: en.readiness.copy })).toBeNull();
  });

  it('A past meeting has no panel', async () => {
    // The 7th still takes values, but it has been held.
    await renderBoard('?meeting=m-2026-10-07');
    await findTile('Revenue');
    expect(queryPanel()).toBeNull();

    // The 21st is to come, but no longer takes values.
    cleanup();
    await renderBoard('?meeting=m-2026-10-21');
    await findTile('Revenue');
    expect(queryPanel()).toBeNull();
  });

  it('The panel stays current', async () => {
    fixtures.boards['m-2026-10-14'] = comingBoard();
    fixtures.boards['m-2026-10-14'].metrics = [
      tile({ metric: definition({ id: 'nps', name: 'NPS' }), value: null }),
    ];
    fixtures.write = () => {
      fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
        completeness: {
          recorded: 4,
          total: 5,
          missing: [missingMetric('otif', 'OTIF', null)],
          owing: 2,
        },
      });
      return jsonResponse({});
    };
    const user = userEvent.setup();
    await renderBoard('?mode=record');
    const panel = await loadedPanel(user);
    expect(within(panel).getByText(/^NPS/)).toBeInTheDocument();

    const field = await screen.findByRole('textbox', { name: 'Value: NPS' });
    await user.type(field, '42');
    await user.tab();

    await waitFor(() => expect(within(panel).queryByText(/^NPS/)).toBeNull());
    expect(panel).toHaveTextContent('2 people have not handed in their data yet');
  });

  it('reads in Polish, with Polish plural forms', async () => {
    const user = userEvent.setup();
    await renderBoard('', { email: MEMBER }, 'pl');
    const panel = await expandedPanel(user);

    expect(panel).toHaveTextContent('3 osoby jeszcze nie przekazały danych');
    expect(panel).toHaveTextContent(`OTIF – ${pl.readiness.noOwner}`);
  });
});

describe('the readiness panel has its own address', () => {
  let scrolled: Element[];

  beforeEach(() => {
    scrolled = [];
    // jsdom lays nothing out, so it has no scrollIntoView of its own.
    Element.prototype.scrollIntoView = vi.fn(function (this: Element) {
      scrolled.push(this);
    });
  });

  afterEach(() => {
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  it('The panel is opened from its address', async () => {
    await renderBoard('?meeting=m-2026-10-14#readiness');
    const panel = await findPanel();

    expect(meetingShown()).toBe('m-2026-10-14');
    expect(summaryOf(panel)).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(scrolled).toEqual([panel]));
  });

  it("Leaving the panel's address collapses it again", async () => {
    // A second coming meeting that takes values, told apart by what it misses.
    fixtures.boards['m-2026-10-21'] = board('2026-10-21', {
      editable: true,
      completeness: {
        recorded: 4,
        total: 5,
        missing: [missingMetric('lead', 'Lead time', null)],
        owing: 2,
      },
    });
    const user = userEvent.setup();
    const expanded = () => summaryOf(document.getElementById('readiness')!);
    await renderBoard('?meeting=m-2026-10-14#readiness');
    await findPanel();
    expect(expanded()).toHaveAttribute('aria-expanded', 'true');

    // To the pulse check and back: the tab drops the fragment.
    await user.click(screen.getByRole('tab', { name: /^Pulse Check/ }));
    await screen.findByRole('region', { name: en.pulse.answersHeading });
    expect(queryPanel()).toBeNull();
    await user.click(screen.getByRole('tab', { name: en.teamHeader.board }));
    await findPanel();
    expect(expanded()).toHaveAttribute('aria-expanded', 'false');

    // From the address again, then on to the next coming meeting.
    cleanup();
    await renderBoard('?meeting=m-2026-10-14#readiness');
    await findPanel();
    expect(expanded()).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: en.board.nextMeeting }));
    await waitFor(() => expect(expanded()).toHaveTextContent('2 people'));
    expect(expanded()).toHaveAttribute('aria-expanded', 'false');

    // Back to the 14th, whose board is cached, so nothing unmounts the panel while
    // loading: only its key keeps the hand-expanded 21st from carrying over.
    await user.click(expanded());
    await waitFor(() => expect(expanded()).toHaveAttribute('aria-expanded', 'true'));
    await user.click(screen.getByRole('button', { name: en.board.previousMeeting }));
    await waitFor(() => expect(expanded()).toHaveTextContent('3 people'));
    expect(expanded()).toHaveAttribute('aria-expanded', 'false');
  });

  it('is not scrolled to without the fragment', async () => {
    await renderBoard();
    await findPanel();

    expect(scrolled).toEqual([]);
  });
});

describe('the addresses of those who owe data are copied', () => {
  it('The addresses are copied', async () => {
    // Anna owns the missing NPS, Jan has not answered; Anna owns OTIF too, as a second gap.
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      completeness: {
        recorded: 3,
        total: 5,
        missing: [missingMetric('nps', 'NPS', LEADER), missingMetric('otif', 'OTIF', LEADER)],
        owing: 2,
      },
    });
    fixtures.pulse!['m-2026-10-14'] = comingPulse({
      missing: [{ employee_id: 'emp-jan', email: JAN, display_name: JAN_NAME }],
      missing_count: 1,
    });
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await renderBoard();
    const panel = await loadedPanel(user);

    await user.click(within(panel).getByRole('button', { name: en.readiness.copy }));

    expect(writeText).toHaveBeenCalledWith(`${LEADER}; ${JAN}`);
    const status = within(panel).getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    await waitFor(() => expect(status).toHaveTextContent('2 addresses copied'));
  });

  it('Copying fails', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.reject(new DOMException('Denied', 'NotAllowedError')));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await renderBoard();
    const panel = await loadedPanel(user);

    await user.click(within(panel).getByRole('button', { name: en.readiness.copy }));

    expect(await within(panel).findByRole('status')).toHaveTextContent(en.readiness.copyFailed);
    const field = within(panel).getByRole<HTMLInputElement>('textbox', {
      name: en.readiness.addressesLabel,
    });
    const list = `${LEADER}; ${JAN}; ${KASIA}`;
    expect(field).toHaveValue(list);
    expect(field).toHaveAttribute('readonly');
    expect(field).toHaveFocus();
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, list.length]);
  });

  it('A viewer from outside the team', async () => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      completeness: {
        recorded: 4,
        total: 5,
        missing: [missingMetric('nps', 'NPS', LEADER)],
        owing: 3,
      },
    });
    fixtures.pulse!['m-2026-10-14'] = comingPulse({
      answers: null,
      missing: null,
      own: null,
      missing_count: 2,
    });
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await renderBoard('', { email: 'stranger@example.com' });
    const panel = await loadedPanel(user);

    const pulse = section(panel, en.readiness.pulseHeading);
    expect(pulse).toHaveTextContent('2 members have not answered');
    expect(within(pulse).queryByRole('listitem')).toBeNull();
    expect(panel).toHaveTextContent('3 people have not handed in their data yet');
    expect(panel).toHaveTextContent(en.readiness.ownersOnly);

    await user.click(within(panel).getByRole('button', { name: en.readiness.copy }));
    expect(writeText).toHaveBeenCalledWith(LEADER);
    await waitFor(() =>
      expect(within(panel).getByRole('status')).toHaveTextContent('1 address copied'),
    );
  });

  it('The merged names match the reported count', () => {
    // Anna owns two missing metrics and has not answered either; Jan has not answered.
    const twoGaps = board('2026-10-14', {
      completeness: {
        recorded: 1,
        total: 3,
        missing: [
          missingMetric('nps', 'NPS', 'Anna@Example.com'),
          missingMetric('otif', 'OTIF', LEADER),
          missingMetric('lead', 'Lead time', null),
        ],
        owing: 2,
      },
    });
    const pulse = comingPulse({
      missing: [
        { employee_id: 'emp-anna', email: LEADER, display_name: LEADER_NAME },
        { employee_id: 'emp-jan', email: JAN, display_name: JAN_NAME },
      ],
    });

    const merged = owingAddresses(twoGaps, pulse);

    expect(merged).toEqual([LEADER, JAN]);
    expect(merged).toHaveLength(twoGaps.completeness.owing);
  });
});
