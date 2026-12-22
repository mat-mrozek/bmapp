/**
 * The identity in the header, and its menu: the email, the choice to follow
 * the system's theme, the language and the way out of the session.
 *
 * The person is named by their display name, read from `/auth/me` through
 * `useCurrentUser`. Reading it on every page is deliberate (design D8 of
 * add-dev-accounts-and-employee-names): that request is what stores the
 * broker's name claims, so it has to run after every sign-in.
 *
 * The menu is MUI's (adopt-psei-design-system decision 4): it closes on an
 * outside click, on Escape and on a choice, and returns the focus to the
 * trigger. The trigger is drawn as in the BM-app topBar: a ghost dark button
 * with the account icon, the name and a chevron.
 */
import { useId, useState } from 'react';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import AccountCircleRoundedIcon from '@mui/icons-material/AccountCircleRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useAuth } from '../features/auth/AuthProvider';
import { useCurrentUser } from '../features/auth/useCurrentUser';
import { useTheme } from '../theme/ThemeProvider';
import { LanguageToggle } from './LanguageToggle';
import { MENU_ICON_SLOT } from './menuIconSlot';

export const ACCOUNT_MENU_ID = 'account-menu';

export function AccountControl() {
  const { t } = useTranslation();
  const { status, email, signIn, signOut } = useAuth();
  const user = useCurrentUser().data;
  const { followsSystem, followSystem, keepCurrent } = useTheme();
  const { pathname } = useLocation();
  // Opened on one page: a change of page by any means closes the menu.
  const [opened, setOpened] = useState<{ anchor: HTMLElement; on: string } | null>(null);
  const anchor = opened?.on === pathname ? opened.anchor : null;
  const setAnchor = (element: HTMLElement | null) =>
    setOpened(element ? { anchor: element, on: pathname } : null);
  const followId = useId();
  const open = anchor !== null;

  if (status === 'restoring') {
    return <Typography variant="labelLarge">{t('auth.restoring')}</Typography>;
  }

  if (status !== 'signedIn' || !email) {
    return (
      <>
        <Button variant="outlined" size="medium" onClick={() => void signIn()}>
          {t('auth.signIn')}
        </Button>
        {status === 'ended' && <span className="visually-hidden">{t('auth.sessionEnded')}</span>}
      </>
    );
  }

  // Until `/auth/me` answers, the token's email is the only identity there is.
  const name = user?.display_name ?? email;

  return (
    <>
      <Button
        color="dark"
        variant="text"
        size="medium"
        startIcon={<AccountCircleRoundedIcon />}
        endIcon={open ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
        aria-label={t('auth.accountLabel', { name })}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={ACCOUNT_MENU_ID}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        {name}
      </Button>
      <Menu
        id={ACCOUNT_MENU_ID}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Typography
          component="li"
          variant="bodyCompact"
          sx={{
            px: 'var(--ds-spacing-2)',
            py: 'var(--ds-spacing-2)',
            color: 'var(--ds-text-secondary)',
          }}
        >
          {email}
        </Typography>
        <Divider />
        <MenuItem
          role="menuitemcheckbox"
          aria-checked={followsSystem}
          aria-labelledby={followId}
          onClick={() => (followsSystem ? keepCurrent() : followSystem())}
        >
          <ListItemIcon sx={MENU_ICON_SLOT}>
            {/* Its padding stays: the design system pulls the control in by the
                same amount, so without it the glyph has no width of its own. */}
            <Checkbox
              checked={followsSystem}
              tabIndex={-1}
              disableRipple
              slotProps={{ input: { 'aria-hidden': true } }}
            />
          </ListItemIcon>
          <ListItemText id={followId}>{t('theme.followSystem')}</ListItemText>
        </MenuItem>
        <LanguageToggle onSwitched={() => setAnchor(null)} />
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            void signOut();
          }}
        >
          <ListItemIcon sx={MENU_ICON_SLOT}>
            <LogoutRoundedIcon />
          </ListItemIcon>
          <ListItemText>{t('auth.signOut')}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
