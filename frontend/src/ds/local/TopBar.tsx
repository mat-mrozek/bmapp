/**
 * `topBar` (BM-app Figma 139:8566) with the declarations strip above it: the
 * header every page carries, which stays at the top of the window while the
 * page scrolls (redesign-dashboard decision 3).
 *
 * ds-odstepstwa: O-01. The design system's `appBar` is for phones only; this
 * desktop bar is a candidate for psei-ds 0.15.0.
 *
 * Logo, product name, the tabs Dashboard / Teams (a menu) / Administration
 * (administrators only) centred on the bar, the theme button and the account
 * menu. Exactly one tab is selected: the one whose pages are shown.
 */
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, matchPath, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ListRoundedIcon from '@mui/icons-material/ListRounded';
import { AccountControl } from '../../components/AccountControl';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAuth } from '../../features/auth/AuthProvider';
import { useIsAdmin } from '../../features/auth/useCurrentUser';
import { useDashboardSummary } from '../../features/dashboard/useDashboardSummary';
import { useTheme } from '../../theme/ThemeProvider';
import { DeclarationsStrip } from './DeclarationsStrip';
import logoDefault from './assets/pseInnowacje.default.svg';
import logoWhite from './assets/pseInnowacje.white.svg';

type Destination = 'dashboard' | 'teams' | 'administration';

/** Which tab a page belongs to; none for an address outside the three. */
function destinationOf(pathname: string, isAdmin: boolean): Destination | false {
  if (['/', '/my-meetings', '/my-pulse'].some((path) => matchPath(path, pathname))) {
    return 'dashboard';
  }
  if (
    ['/teams', '/teams/*', '/my-teams', '/team-metrics'].some((path) => matchPath(path, pathname))
  ) {
    return 'teams';
  }
  if (isAdmin && matchPath('/metric-types', pathname)) return 'administration';
  return false;
}

/** A tab's caption: an icon before the words, as the Figma tab's iconStart. */
function caption(icon: ReactNode, text: string) {
  return (
    <Box
      component="span"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}
    >
      {icon}
      {text}
    </Box>
  );
}

const TAB_ICON = { width: 'var(--ds-spacing-5)', height: 'var(--ds-spacing-5)' };

export function TopBar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { status } = useAuth();
  const isAdmin = useIsAdmin();
  const { theme } = useTheme();
  const summary = useDashboardSummary();
  // Opened on one page: a change of page by any means closes the menu.
  const [opened, setOpened] = useState<{ anchor: HTMLElement; on: string } | null>(null);
  const teamsAnchor = opened?.on === pathname ? opened.anchor : null;
  const teamsOpen = teamsAnchor !== null;
  const setTeamsAnchor = (anchor: HTMLElement | null) =>
    setOpened(anchor ? { anchor, on: pathname } : null);
  const current = destinationOf(pathname, isAdmin);
  const signedIn = status === 'signedIn';

  return (
    <AppBar
      position="sticky"
      color="inherit"
      // The strip and the bar draw their own lines below; the adapter's frame
      // around the bar would add one above the strip and at both edges. On a
      // narrow window the bar is clipped rather than scrolling the page
      // sideways, until the phone's header is designed (stage 8).
      sx={{ backgroundColor: 'var(--ds-surface-default)', border: 'none', overflowX: 'clip' }}
    >
      <DeclarationsStrip declarations={summary.data?.declarations} />
      <Box
        sx={{
          position: 'relative',
          height: 'var(--ds-spacing-16)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--ds-spacing-6)',
          px: 'var(--ds-spacing-8)',
          backgroundColor: 'var(--ds-surface-default)',
          borderBottom: 'var(--ds-borderWidth-sm) solid var(--ds-border-subtle)',
          color: 'var(--ds-text-primary)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-4)' }}>
          {/* The logo is the System Identyfikacji Wizualnej's: never recoloured,
              the white one on the dark theme's bar. */}
          <Box
            component="img"
            src={theme === 'dark' ? logoWhite : logoDefault}
            alt={t('topBar.logo')}
            sx={{ height: 'calc(var(--ds-spacing-7))', display: 'block' }}
          />
          <Box
            aria-hidden
            sx={{
              width: 'var(--ds-borderWidth-sm)',
              height: 'var(--ds-spacing-6)',
              backgroundColor: 'var(--ds-border-subtle)',
            }}
          />
          <Typography variant="labelLarge" sx={{ fontWeight: 'var(--ds-fontWeight-semiBold)' }}>
            {t('topBar.product')}
          </Typography>
        </Box>

        {signedIn && (
          <Box
            component="nav"
            aria-label={t('topBar.navLabel')}
            sx={{
              // Centred on the whole bar, not on the room between the brand
              // and the controls, whose widths differ (Figma, 17.12.2026).
              position: 'absolute',
              left: '50%',
              // The tabs' own bottom line lies on the bar's border, as one line.
              bottom: 'calc(-1 * var(--ds-borderWidth-sm))',
              transform: 'translateX(-50%)',
            }}
          >
            <Tabs
              value={current}
              variant="scrollable"
              scrollButtons={false}
              aria-label={t('topBar.navLabel')}
            >
              <Tab
                value="dashboard"
                component={RouterLink}
                to="/"
                label={caption(<DashboardRoundedIcon sx={TAB_ICON} />, t('topBar.dashboard'))}
                aria-current={current === 'dashboard' ? 'page' : undefined}
              />
              <Tab
                value="teams"
                label={caption(<GroupsRoundedIcon sx={TAB_ICON} />, t('topBar.teams'))}
                icon={
                  teamsOpen ? (
                    <ExpandLessRoundedIcon sx={TAB_ICON} />
                  ) : (
                    <ExpandMoreRoundedIcon sx={TAB_ICON} />
                  )
                }
                iconPosition="end"
                aria-haspopup="menu"
                aria-expanded={teamsOpen}
                aria-controls="teams-menu"
                aria-current={current === 'teams' ? 'page' : undefined}
                onClick={(event) => setTeamsAnchor(event.currentTarget)}
              />
              {isAdmin && (
                <Tab
                  value="administration"
                  component={RouterLink}
                  to="/metric-types"
                  label={caption(
                    <AdminPanelSettingsRoundedIcon sx={TAB_ICON} />,
                    t('topBar.administration'),
                  )}
                  aria-current={current === 'administration' ? 'page' : undefined}
                />
              )}
            </Tabs>
            <Menu
              id="teams-menu"
              anchorEl={teamsAnchor}
              open={teamsOpen}
              onClose={() => setTeamsAnchor(null)}
              slotProps={{ list: { dense: true, 'aria-label': t('topBar.teamsMenu') } }}
              sx={{ '& .MuiMenu-paper': { width: 320 } }}
            >
              {(summary.data?.teams ?? []).map((team) => (
                <MenuItem
                  key={team.id}
                  component={RouterLink}
                  to={`/teams/${encodeURIComponent(team.id)}`}
                  onClick={() => setTeamsAnchor(null)}
                >
                  <ListItemIcon>
                    <GroupsRoundedIcon />
                  </ListItemIcon>
                  <ListItemText>{team.name}</ListItemText>
                </MenuItem>
              ))}
              {(summary.data?.teams.length ?? 0) > 0 && <Divider />}
              <MenuItem component={RouterLink} to="/teams" onClick={() => setTeamsAnchor(null)}>
                <ListItemIcon>
                  <ListRoundedIcon />
                </ListItemIcon>
                <ListItemText>{t('topBar.allTeams')}</ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        )}

        <Box sx={{ flex: 1 }} />
        <ThemeToggle />
        <AccountControl />
      </Box>
    </AppBar>
  );
}
