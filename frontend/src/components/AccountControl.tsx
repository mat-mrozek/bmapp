/**
 * The identity in the header, and the way out of the session.
 *
 * The person is named by their display name, read from `/auth/me` through
 * `useCurrentUser`. Reading it on every page is deliberate (design D8 of
 * add-dev-accounts-and-employee-names): that request is what stores the
 * broker's name claims, so it has to run after every sign-in, not only on the
 * pages that ask whether someone is an administrator.
 *
 * The email is shown only in the menu, where the address itself is the point.
 * The menu is a disclosure rather than an ARIA menu, as the Configuration
 * group is: what it holds is ordinary content and a button, reached by Tab.
 * Like that group it is a native `popover="auto"`, which the browser closes on
 * an outside click and on Escape and draws above the page.
 *
 * The menu also holds the choice to follow the system's theme (appearance:
 * "A user can go back to following the system"). It is a checkbox, so whether
 * the interface follows the system is visible as well as changeable; clearing
 * it keeps the theme in effect as an explicit choice.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/AuthProvider';
import { useCurrentUser } from '../features/auth/useCurrentUser';
import { useTheme } from '../theme/ThemeProvider';
import controls from '../styles/controls.module.css';
import styles from './AccountControl.module.css';

export function AccountControl() {
  const { t } = useTranslation();
  const { status, email, signIn, signOut } = useAuth();
  const user = useCurrentUser().data;
  const { followsSystem, followSystem, keepCurrent } = useTheme();
  // Set only from the panel's toggle event: the browser opens and closes the
  // popover, and this follows it for `aria-expanded` and the menu's content.
  const [open, setOpen] = useState(false);

  if (status === 'restoring') {
    return <p className={styles.identity}>{t('auth.restoring')}</p>;
  }

  if (status !== 'signedIn' || !email) {
    return (
      <p className={styles.identity}>
        <button type="button" onClick={() => void signIn()}>
          {t('auth.signIn')}
        </button>
        {status === 'ended' && <span className="visually-hidden">{t('auth.sessionEnded')}</span>}
      </p>
    );
  }

  // Until `/auth/me` answers, the token's email is the only identity there is.
  const name = user?.display_name ?? email;
  const initials = user?.initials ?? email.slice(0, 1).toUpperCase();

  return (
    <>
      <button
        type="button"
        className={`${styles.identity} ${styles.trigger}`}
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={t('auth.accountLabel', { name })}
        popoverTarget="account-menu"
      >
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <span className={styles.name}>{name}</span>
        <span className={styles.caret} aria-hidden="true" />
      </button>
      <div
        id="account-menu"
        popover="auto"
        className={styles.menu}
        onToggle={(event) => setOpen(event.newState === 'open')}
      >
        {open && (
          <>
            <p className={styles.email}>{email}</p>
            <label className={styles.option}>
              <input
                type="checkbox"
                checked={followsSystem}
                onChange={(event) => (event.target.checked ? followSystem() : keepCurrent())}
              />
              {t('theme.followSystem')}
            </label>
            <button type="button" className={controls.button} onClick={() => void signOut()}>
              {t('auth.signOut')}
            </button>
          </>
        )}
      </div>
    </>
  );
}
