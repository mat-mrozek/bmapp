/**
 * The readiness panel in the recording view. One test per scenario of "The
 * readiness panel", "Copy the addresses of those who owe data" and "The panel
 * shows pulse names only to those who may read them" in
 * specs/meeting-readiness/spec.md.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { renderWithLanguage } from '../../../test/render';
import { en } from '../../../i18n/en';
import { pl } from '../../../i18n/pl';
import type { Language } from '../../../i18n/languages';
import type { MissingMetric } from '../../../api/metrics';
import {
  board,
  definition,
  derivedName,
  jsonResponse,
  LEADER,
  LEADER_NAME,
  MEETINGS,
  MEMBER,
  MONDAY,
  pulseResults,
  serveBoard,
  TEAM_ID,
  tile,
  TREND,
  type Fixtures,
} from '../boardFixture';
import { owingAddresses, whoOwes } from './owing';
import { RecordingPage } from './RecordingPage';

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

async function openPanel(
  meetingId = 'm-2026-10-14',
  auth: { email?: string; isAdmin?: boolean } = { email: MEMBER },
  language: Language = 'en',
) {
  await renderWithLanguage(
    <Routes>
      <Route path="/teams/:teamId/recording" element={<RecordingPage />} />
    </Routes>,
    language,
    { route: `/teams/${TEAM_ID}/recording?meeting=${meetingId}`, auth },
  );
  const strings = language === 'pl' ? pl : en;
  await screen.findByRole('group', { name: strings.recording.filterLabel }, { timeout: 5000 });
}

/** The panel, once the pulse results have reached it too. */
const panel = () => screen.findByRole('region', { name: /still owes? data|Brakuje danych/ });
const people = async () =>
  within(await panel())
    .getAllByRole('listitem')
    .map((item) => item.textContent);

function stubClipboard(writeText: () => Promise<void>) {
  const spy = vi.fn(writeText);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: spy }, configurable: true });
  return spy;
}

describe('the readiness panel', () => {
  it('The panel lists what is missing', async () => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      completeness: {
        recorded: 2,
        total: 5,
        missing: [
          missingMetric('otif', 'OTIF', KASIA),
          missingMetric('nps', 'NPS', LEADER),
          missingMetric('lead', 'Lead time', LEADER),
        ],
        owing: 3,
      },
    });
    await openPanel();

    await waitFor(async () =>
      expect(await people()).toEqual([
        `${LEADER_NAME} · 2 values`,
        `${derivedName(KASIA)} · 1 value, Pulse Check`,
        `${JAN_NAME} · Pulse Check`,
      ]),
    );
    expect(await panel()).toHaveAccessibleName('3 people still owe data');
    expect(await panel()).toHaveTextContent('2 of 5 recorded');
    // Named, not addressed: the addresses are only what the copy button copies.
    expect(await panel()).not.toHaveTextContent('@');
  });

  it('A value without an owner', async () => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      completeness: {
        recorded: 4,
        total: 5,
        missing: [missingMetric('otif', 'OTIF', null)],
        owing: 0,
      },
    });
    fixtures.pulse!['m-2026-10-14'] = comingPulse({ missing: [], missing_count: 0 });
    await openPanel();

    const region = await screen.findByRole('region', { name: en.readiness.owingNoOne });
    expect(within(region).getByRole('listitem')).toHaveTextContent('No owner · 1 value');
    expect(screen.queryByRole('button', { name: en.readiness.copy })).toBeNull();
  });

  it('A complete meeting says so', async () => {
    fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
      completeness: { recorded: 5, total: 5, missing: [], owing: 0 },
    });
    fixtures.pulse!['m-2026-10-14'] = comingPulse({ answered: 6, missing: [], missing_count: 0 });
    await openPanel();

    const alert = (await screen.findByText(en.readiness.completeTitle)).closest('[role="alert"]');
    expect(alert).toHaveTextContent('5 of 5 values and 6 of 6 Pulse Check answers.');
    expect(alert).toHaveTextContent(en.readiness.mayStart);
    expect(screen.queryByRole('button', { name: en.readiness.copy })).toBeNull();
  });

  it('A frozen meeting has no panel', async () => {
    await openPanel('m-2026-09-30');

    expect(screen.queryByText(/still owe/)).toBeNull();
    expect(screen.queryByText(en.readiness.completeTitle)).toBeNull();
  });

  it('The panel stays current', async () => {
    fixtures.boards['m-2026-10-14'] = {
      ...comingBoard(),
      metrics: [
        tile({ metric: definition({ id: 'nps', name: 'NPS' }), value: null, status: 'no_data' }),
      ],
    };
    fixtures.write = () => {
      fixtures.boards['m-2026-10-14'] = board('2026-10-14', {
        metrics: [tile({ metric: definition({ id: 'nps', name: 'NPS' }), value: '42' })],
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
    await openPanel();
    await waitFor(async () => expect(await people()).toContain(`${LEADER_NAME} · 1 value`));
    await user.click(screen.getByRole('button', { name: /^All ·/ }));

    await user.type(screen.getByRole('textbox', { name: 'Value: NPS' }), '42');
    await user.tab();

    await waitFor(async () => expect(await panel()).toHaveTextContent('4 of 5 recorded'));
    expect(await panel()).toHaveAccessibleName('2 people still owe data');
    expect(await people()).not.toContain(`${LEADER_NAME} · 1 value`);
  });

  it('marks the viewer, and reads in Polish with Polish plural forms', async () => {
    await openPanel('m-2026-10-14', { email: LEADER }, 'pl');

    expect(await panel()).toHaveAccessibleName('Brakuje danych od 3 osób');
    await waitFor(async () => expect(await people()).toContain(`${LEADER_NAME} (Ty) · 1 wynik`));
    expect(await people()).toContain('Bez właściciela · 1 wynik');
  });

  it('names no one and offers no addresses while names are hidden', async () => {
    const user = userEvent.setup();
    await openPanel();
    await screen.findByText(JAN_NAME);

    await user.click(screen.getByRole('switch', { name: en.meetingBar.hideNames }));

    expect(await people()).toEqual(['2 values, 2 Pulse Check answers']);
    expect(screen.queryByRole('button', { name: en.readiness.copy })).toBeNull();
    for (const name of [LEADER_NAME, JAN_NAME, KASIA_NAME]) {
      expect(screen.queryByText(new RegExp(name))).toBeNull();
    }
  });
});

describe('the addresses of those who owe data are copied', () => {
  it('The addresses are copied', async () => {
    fixtures.pulse!['m-2026-10-14'] = comingPulse({
      missing: [{ employee_id: 'emp-jan', email: JAN, display_name: JAN_NAME }],
      missing_count: 1,
    });
    const user = userEvent.setup();
    const writeText = stubClipboard(() => Promise.resolve());
    await openPanel();
    await screen.findByText(JAN_NAME);

    await user.click(screen.getByRole('button', { name: en.readiness.copy }));

    expect(writeText).toHaveBeenCalledWith(`${LEADER}; ${JAN}`);
    const status = within(await panel()).getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    await waitFor(() => expect(status).toHaveTextContent('2 addresses copied'));
  });

  it('Copying fails', async () => {
    const user = userEvent.setup();
    stubClipboard(() => Promise.reject(new DOMException('Denied', 'NotAllowedError')));
    await openPanel();
    await screen.findByText(JAN_NAME);

    await user.click(screen.getByRole('button', { name: en.readiness.copy }));

    const field = await screen.findByRole<HTMLInputElement>('textbox', {
      name: en.readiness.addressesLabel,
    });
    expect(within(await panel()).getByRole('status')).toHaveTextContent(en.readiness.copyFailed);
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
    const writeText = stubClipboard(() => Promise.resolve());
    await openPanel('m-2026-10-14', { email: 'stranger@example.com' });

    await waitFor(async () =>
      expect(await people()).toEqual([
        `${LEADER_NAME} · 1 value`,
        '2 members have not answered the Pulse Check',
      ]),
    );
    expect(await panel()).toHaveAccessibleName('3 people still owe data');
    expect(await panel()).toHaveTextContent(en.readiness.ownersOnly);
    await user.click(screen.getByRole('button', { name: en.readiness.copy }));
    expect(writeText).toHaveBeenCalledWith(LEADER);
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

    const merged = owingAddresses(whoOwes(twoGaps, pulse));

    expect(merged).toEqual([LEADER, JAN]);
    expect(merged).toHaveLength(twoGaps.completeness.owing);
  });
});
