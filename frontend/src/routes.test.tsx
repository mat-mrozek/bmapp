/**
 * The route table and the shell every page renders inside.
 * See "The application opens at the dashboard", "Every page carries the
 * navigation menu" and "The Teams menu" in specs/dashboard/spec.md.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from './routes';
import { renderWithLanguage } from './test/render';
import { AddressProbe } from './test/AddressProbe';
import { en } from './i18n/en';
import { pl } from './i18n/pl';
import { TEAM, dashboardSummary } from './features/dashboard/dashboardFixture';
import { PERSONAL_TEAMS } from './features/personal/personalFixture';

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  fetchMock.mockImplementation((url: string) =>
    Promise.resolve({
      ok: true,
      status: 200,
      json: async () => (String(url).includes('/dashboard') ? dashboardSummary() : []),
    } as Response),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

const nav = () => screen.getByRole('navigation', { name: en.topBar.navLabel });
const tab = (name: string) => within(nav()).getByRole('tab', { name: new RegExp(name) });
const greeting = () => screen.findByRole('heading', { level: 1, name: /^Hello, / });

describe('the route table', () => {
  it('The root address shows the dashboard', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', { route: '/' });

    expect(await greeting()).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: en.teams.heading })).not.toBeInTheDocument();
  });

  it('The teams address can be opened directly', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', {
      route: '/teams',
    });

    expect(await screen.findByRole('heading', { name: en.teams.heading })).toBeInTheDocument();
    expect(tab(en.topBar.teams)).toHaveAttribute('aria-current', 'page');
  });

  it("shows a team's members page at its own address", async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: async () =>
          String(url).includes('/dashboard')
            ? dashboardSummary()
            : {
                id: 'team-1',
                name: 'Platform',
                board: { id: 'board-1', name: 'Platform', schedule: null },
                members: [{ employee_id: 'emp-1', email: 'anna@example.com', is_leader: true }],
              },
      } as Response),
    );

    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', {
      route: '/teams/team-1/members',
    });

    expect(await screen.findByRole('heading', { name: 'Members of Platform' })).toBeInTheDocument();
    // A team's own pages are under Teams.
    expect(tab(en.topBar.teams)).toHaveAttribute('aria-current', 'page');
  });

  it('the old address leads to the new page', async () => {
    await renderWithLanguage(
      <>
        <AppRoutes completeSignIn={async () => true} />
        <AddressProbe />
      </>,
      'en',
      { route: '/global-metrics' },
    );

    expect(
      await screen.findByRole('heading', { name: en.metricTypes.heading }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('address')).toHaveTextContent(/^\/metric-types$/);
  });

  it('An unknown address falls back to the dashboard', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', {
      route: '/nothing-here',
    });

    expect(await greeting()).toBeInTheDocument();
  });

  it('navigates back to the dashboard', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', {
      route: '/teams',
    });
    await screen.findByRole('heading', { name: en.teams.heading });

    await userEvent.click(tab(en.topBar.dashboard));

    expect(await greeting()).toBeInTheDocument();
  });
});

describe('the dashboard destination', () => {
  it('The dashboard is named in the active language', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', { route: '/' });
    expect(tab('Dashboard')).toHaveAttribute('href', '/');

    await userEvent.click(await screen.findByRole('button', { name: /^Account/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: en.language.switchToPl }));

    const polishNav = await screen.findByRole('navigation', { name: pl.topBar.navLabel });
    expect(within(polishNav).getByRole('tab', { name: /Pulpit/ })).toHaveAttribute('href', '/');
  });
});

describe('the header', () => {
  it('is on the dashboard and on the team page alike', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', { route: '/' });
    expect(nav()).toBeInTheDocument();
    // Each test starts on a system that asks for the light theme.
    expect(screen.getByRole('button', { name: en.theme.switchToDark })).toBeInTheDocument();
    expect(screen.getByTestId('declarations-strip')).toBeInTheDocument();

    await userEvent.click(tab(en.topBar.teams));
    await userEvent.click(screen.getByRole('menuitem', { name: en.topBar.allTeams }));

    expect(await screen.findByRole('heading', { name: en.teams.heading })).toBeInTheDocument();
    expect(nav()).toBeInTheDocument();
    expect(screen.getByTestId('declarations-strip')).toBeInTheDocument();
  });

  it('shows the identity of the signed-in person, with a way out of the session', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', {
      route: '/',
      auth: { email: 'jan.kowalski@pse.pl' },
    });

    const account = await screen.findByRole('button', { name: 'Account: Jan Kowalski' });
    expect(account).toHaveTextContent('Jan Kowalski');
    await userEvent.click(account);
    expect(screen.getByText('jan.kowalski@pse.pl')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: en.auth.signOut })).toBeInTheDocument();
  });

  it('offers the sign-in and no identity when nobody is signed in', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', {
      route: '/',
      auth: { email: null },
    });

    // In the header; the signed-out panel offers it too, in the page's place.
    expect(
      within(screen.getByRole('banner')).getByRole('button', { name: en.auth.signIn }),
    ).toBeInTheDocument();
    expect(screen.queryByText('jan.kowalski@pse.pl')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: en.topBar.navLabel })).not.toBeInTheDocument();
  });
});

describe('the navigation menu', () => {
  it('The top-level destinations', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', { route: '/' });

    expect(
      within(nav())
        .getAllByRole('tab')
        .map((node) => node.textContent),
    ).toEqual([en.topBar.dashboard, en.topBar.teams]);
    expect(tab(en.topBar.dashboard)).toHaveAttribute('aria-current', 'page');
    for (const gone of [en.nav.myTeams, en.nav.myMeetings, en.nav.myPulse, en.nav.configuration]) {
      expect(within(nav()).queryByText(gone)).not.toBeInTheDocument();
    }
    expect(within(nav()).queryByText(/archive/i)).not.toBeInTheDocument();
  });

  it('Administration is offered to administrators', async () => {
    await renderWithLanguage(
      <>
        <AppRoutes completeSignIn={async () => true} />
        <AddressProbe />
      </>,
      'en',
      { route: '/', auth: { isAdmin: true } },
    );
    await greeting();

    expect(
      within(nav())
        .getAllByRole('tab')
        .map((node) => node.textContent),
    ).toEqual([en.topBar.dashboard, en.topBar.teams, en.topBar.administration]);
    await userEvent.click(tab(en.topBar.administration));

    expect(
      await screen.findByRole('heading', { name: en.metricTypes.heading }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('address')).toHaveTextContent(/^\/metric-types$/);
    expect(tab(en.topBar.administration)).toHaveAttribute('aria-current', 'page');
  });

  it('A personal page keeps its own address', async () => {
    await renderWithLanguage(
      <>
        <AppRoutes completeSignIn={async () => true} />
        <AddressProbe />
      </>,
      'en',
      { route: '/my-meetings' },
    );

    expect(
      await screen.findByRole('heading', { name: en.personal.meetingsHeading }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('address')).toHaveTextContent(/^\/my-meetings$/);
    expect(tab(en.topBar.dashboard)).toHaveAttribute('aria-current', 'page');
  });

  it("The menu lists the viewer's teams", async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: async () =>
          String(url).includes('/dashboard')
            ? dashboardSummary({
                teams: [TEAM, { ...TEAM, id: 'zdr', name: 'Zespół Danych i Raportowania' }],
              })
            : [],
      } as Response),
    );
    await renderWithLanguage(
      <>
        <AppRoutes completeSignIn={async () => true} />
        <AddressProbe />
      </>,
      'en',
      { route: '/' },
    );
    await greeting();
    expect(tab(en.topBar.teams)).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(tab(en.topBar.teams));

    // The open menu is modal, so the rest of the page is hidden from the tree.
    expect(screen.getByRole('tab', { name: /Teams/, hidden: true })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const menu = screen.getByRole('menu');
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Zespół Platformy Cyfrowej', 'Zespół Danych i Raportowania', en.topBar.allTeams]);
    // Each team leads to its board.
    expect(
      within(menu).getByRole('menuitem', { name: 'Zespół Danych i Raportowania' }),
    ).toHaveAttribute('href', '/teams/zdr');
  });

  it('All teams leads to the team list', async () => {
    await renderWithLanguage(
      <>
        <AppRoutes completeSignIn={async () => true} />
        <AddressProbe />
      </>,
      'en',
      { route: '/' },
    );
    await greeting();

    await userEvent.click(tab(en.topBar.teams));
    await userEvent.click(screen.getByRole('menuitem', { name: en.topBar.allTeams }));

    expect(await screen.findByRole('heading', { name: en.teams.heading })).toBeInTheDocument();
    expect(screen.getByTestId('address')).toHaveTextContent(/^\/teams$/);
    expect(tab(en.topBar.teams)).toHaveAttribute('aria-current', 'page');
  });

  it('closes the Teams menu when the page changes', async () => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', { route: '/' });
    await greeting();
    await userEvent.click(tab(en.topBar.teams));
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('menuitem', { name: en.topBar.allTeams }));

    await screen.findByRole('heading', { name: en.teams.heading });
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(tab(en.topBar.teams)).toHaveAttribute('aria-expanded', 'false');
  });

  it.each([
    ['/my-teams', en.personal.teamsHeading],
    ['/my-meetings', en.personal.meetingsHeading],
    ['/my-pulse', en.personal.pulseHeading],
    ['/team-metrics', en.personal.teamMetricsHeading],
  ])('opens %s directly, as after a reload', async (route, heading) => {
    await renderWithLanguage(<AppRoutes completeSignIn={async () => true} />, 'en', { route });

    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
  });
});

describe("the back links of a team's pages", () => {
  const TEAM = {
    id: 'platform-core',
    name: 'Platform Core',
    board: { id: 'board-1', name: 'Platform Core', schedule: null },
    members: [
      { employee_id: 'emp-1', email: 'jan.kowalski@pse.pl', is_leader: true, is_deputy: false },
    ],
  };

  beforeEach(() => {
    fetchMock.mockImplementation((url: string) => {
      const path = String(url);
      let body: unknown = [];
      if (path.endsWith('/dashboard')) body = dashboardSummary({ teams: PERSONAL_TEAMS });
      else if (path.endsWith('/teams/platform-core')) body = TEAM;
      else if (path.endsWith('/meetings')) body = { schedule: null, meetings: [] };
      return Promise.resolve({ ok: true, status: 200, json: async () => body } as Response);
    });
  });

  const heading = (name: string) => screen.findByRole('heading', { name });

  it('A page opened from the board leads back to the board, which still knows its origin', async () => {
    await renderWithLanguage(
      <>
        <AppRoutes completeSignIn={async () => true} />
        <AddressProbe />
      </>,
      'en',
      { route: '/my-teams' },
    );
    await userEvent.click(await screen.findByRole('link', { name: 'Board of Platform Core' }));
    await heading('Board of Platform Core');

    await userEvent.click(screen.getByRole('link', { name: en.board.meetingsLink }));
    await heading('Meetings of Platform Core');

    await userEvent.click(screen.getByRole('link', { name: en.back.board }));
    await heading('Board of Platform Core');
    expect(screen.getByTestId('address')).toHaveTextContent(/^\/teams\/platform-core$/);

    await userEvent.click(screen.getByRole('link', { name: en.back.myTeams }));
    expect(await heading(en.personal.teamsHeading)).toBeInTheDocument();
    expect(screen.getByTestId('address')).toHaveTextContent(/^\/my-teams$/);
  });

  it('A page with no recorded origin falls back to its default', async () => {
    const pages = [
      ['/teams/platform-core', 'Board of Platform Core', en.board.back, '/teams'],
      ['/teams/platform-core/meetings', 'Meetings of Platform Core', en.meetings.back, '/teams'],
      ['/teams/platform-core/members', 'Members of Platform Core', en.members.back, '/teams'],
      [
        '/teams/platform-core/metrics',
        'Metrics of Platform Core',
        en.metrics.back,
        '/teams/platform-core',
      ],
    ] as const;

    // Each opened as from a bookmark: an address, and no state.
    for (const [route, name, caption, target] of pages) {
      const { unmount } = await renderWithLanguage(
        <AppRoutes completeSignIn={async () => true} />,
        'en',
        { route },
      );
      await heading(name);

      expect(screen.getByRole('link', { name: caption })).toHaveAttribute('href', target);
      unmount();
    }
  });
});
