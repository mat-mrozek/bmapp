/**
 * Requirement (dashboard): the dashboard identifies the signed-in person - by
 * display name and initials in the header, the email in the account menu.
 * See design D8 of add-dev-accounts-and-employee-names.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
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
    expect(trigger).toHaveTextContent('JK');
    expect(trigger).toHaveTextContent('Jan Kowalski');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('jan.kowalski@example.com')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: en.auth.signOut })).not.toBeInTheDocument();

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('jan.kowalski@example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: en.auth.signOut })).toBeInTheDocument();
  });

  it('Stored names give the initials', async () => {
    await renderWithLanguage(<AccountControl />, 'en', {
      auth: { email: 'adam.walek@example.com', displayName: 'Adam Wałek', initials: 'AW' },
    });

    expect(account('Adam Wałek')).toHaveTextContent('AWAdam Wałek');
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
    await userEvent.click(screen.getByRole('button', { name: en.auth.signOut }));

    expect(signOut).toHaveBeenCalledOnce();
  });

  // Escape and an outside click are the browser's own popover behaviour;
  // e2e/sign-in-and-out.spec.ts proves them on Chromium.

  it('aria-expanded follows the menu', async () => {
    await renderWithLanguage(<AccountControl />, 'en', {
      auth: { email: 'jan.kowalski@example.com' },
    });
    const trigger = account('Jan Kowalski');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    // However the browser closes it, the panel's toggle event folds it away.
    document.getElementById('account-menu')!.hidePopover();

    expect(await screen.findByRole('button', { name: /^Account/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.queryByText('jan.kowalski@example.com')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: en.auth.signOut })).not.toBeInTheDocument();
  });

  it('names the account in Polish', async () => {
    await renderWithLanguage(<AccountControl />, 'pl', {
      auth: { email: 'jan.kowalski@example.com' },
    });

    await userEvent.click(account('Jan Kowalski', pl.auth.accountLabel));

    expect(screen.getByRole('button', { name: pl.auth.signOut })).toBeInTheDocument();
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
    const follow = screen.getByRole('checkbox', { name: en.theme.followSystem });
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
    const follow = screen.getByRole('checkbox', { name: pl.theme.followSystem });
    expect(follow).toBeChecked();

    await userEvent.click(follow);

    expect(follow).not.toBeChecked();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
