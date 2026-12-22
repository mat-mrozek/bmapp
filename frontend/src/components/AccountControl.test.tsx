/**
 * Requirement (dashboard): the dashboard identifies the signed-in person - by
 * display name in the header, the email in the account menu.
 * See design D8 of add-dev-accounts-and-employee-names.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountControl } from './AccountControl';
import { AuthContext } from '../features/auth/AuthProvider';
import { renderWithLanguage } from '../test/render';
import { en } from '../i18n/en';
import { pl } from '../i18n/pl';
import { setSystemTheme } from '../test/matchMediaStub';
import { ThemeToggle } from './ThemeToggle';
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from '../theme/themes';

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.localStorage.clear();
  document.documentElement.removeAttribute(THEME_ATTRIBUTE);
});

const account = (name: string, label: string = en.auth.accountLabel) =>
  screen.getByRole('button', { name: label.replace('{{name}}', name) });

describe('the account control', () => {
  it('The identity is displayed', async () => {
    await renderWithLanguage(<AccountControl />, 'en', {
      auth: { email: 'jan.kowalski@example.com', displayName: 'Jan Kowalski', initials: 'JK' },
    });

    const trigger = account('Jan Kowalski');
    expect(trigger).toHaveTextContent('Jan Kowalski');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('jan.kowalski@example.com')).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: en.auth.signOut })).not.toBeInTheDocument();

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('jan.kowalski@example.com')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: en.auth.signOut })).toBeInTheDocument();
  });

  it('Stored names give the initials', async () => {
    await renderWithLanguage(<AccountControl />, 'en', {
      auth: { email: 'adam.walek@example.com', displayName: 'Adam Wałek', initials: 'AW' },
    });

    // The header names the person; the initials travel in the summary.
    expect(account('Adam Wałek')).toHaveTextContent(/^Adam Wałek$/);
  });

  it('signs out from its menu', async () => {
    const signOut = vi.fn(async () => {});
    await renderWithLanguage(
      <AuthContext.Provider
        value={{
          status: 'signedIn',
          email: 'jan.kowalski@example.com',
          configured: true,
          signIn: async () => {},
          signOut,
        }}
      >
        <AccountControl />
      </AuthContext.Provider>,
      'en',
      { auth: { email: 'jan.kowalski@example.com' } },
    );

    await userEvent.click(account('Jan Kowalski'));
    await userEvent.click(screen.getByRole('menuitem', { name: en.auth.signOut }));

    expect(signOut).toHaveBeenCalledOnce();
  });

  // An outside click is MUI's menu behaviour; e2e/navigation.spec.ts proves
  // it on Chromium.

  it('aria-expanded follows the menu', async () => {
    await renderWithLanguage(<AccountControl />, 'en', {
      auth: { email: 'jan.kowalski@example.com' },
    });
    const trigger = account('Jan Kowalski');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');

    expect(await screen.findByRole('button', { name: /^Account/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await waitFor(() =>
      expect(screen.queryByRole('menuitem', { name: en.auth.signOut })).not.toBeInTheDocument(),
    );
  });

  it('names the account in Polish', async () => {
    await renderWithLanguage(<AccountControl />, 'pl', {
      auth: { email: 'jan.kowalski@example.com' },
    });

    await userEvent.click(account('Jan Kowalski', pl.auth.accountLabel));

    expect(screen.getByRole('menuitem', { name: pl.auth.signOut })).toBeInTheDocument();
  });

  it('offers the sign-in and no identity when nobody is signed in', async () => {
    await renderWithLanguage(<AccountControl />, 'en', { auth: { email: null } });

    expect(screen.getByRole('button', { name: en.auth.signIn })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Account/ })).not.toBeInTheDocument();
  });

  // Requirement (appearance): A user can go back to following the system.
  it('Following the system again', async () => {
    setSystemTheme('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    await renderWithLanguage(
      <>
        <ThemeToggle />
        <AccountControl />
      </>,
      'en',
      { auth: { email: 'jan.kowalski@example.com' } },
    );
    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('light');
    await userEvent.click(account('Jan Kowalski'));
    const follow = screen.getByRole('menuitemcheckbox', { name: en.theme.followSystem });
    expect(follow).not.toBeChecked();

    await userEvent.click(follow);

    expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark');
    expect(follow).toBeChecked();
    // Forgotten, so the next visit follows the system too.
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('keeps the current theme as a choice when following the system is cleared', async () => {
    setSystemTheme('dark');
    await renderWithLanguage(<AccountControl />, 'pl', {
      auth: { email: 'jan.kowalski@example.com' },
    });
    await userEvent.click(account('Jan Kowalski', pl.auth.accountLabel));
    const follow = screen.getByRole('menuitemcheckbox', { name: pl.theme.followSystem });
    expect(follow).toBeChecked();

    await userEvent.click(follow);

    expect(follow).not.toBeChecked();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  // Requirement (localization): A user can change the language.
  it('The toggle is in the account menu', async () => {
    await renderWithLanguage(<AccountControl />, 'en', {
      auth: { email: 'jan.kowalski@example.com' },
    });
    expect(
      screen.queryByRole('menuitem', { name: en.language.switchToPl }),
    ).not.toBeInTheDocument();

    await userEvent.click(account('Jan Kowalski'));

    const items = [...screen.getByRole('menu').querySelectorAll('[role^="menuitem"]')].map(
      (item) => item.getAttribute('aria-label') ?? item.textContent,
    );
    expect(items).toEqual([en.theme.followSystem, en.language.switchToPl, en.auth.signOut]);
  });
});
