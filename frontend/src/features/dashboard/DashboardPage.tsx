/**
 * The landing page (Figma: BM-app 115:6997 / 115:7775 and its states).
 *
 * The greeting with today's date, then "Upcoming meetings" beside "Assigned
 * to me", then "My teams". What each meeting row shows is decided in
 * `plan.ts`; this page only lays the sections out with the numbers of
 * docs/interfejs.md: padding 32, 24 between blocks, the side column 480.
 *
 * A failure leaves the page usable: the declarations strip and the header
 * live above this component, so navigation, language and theme still work.
 */
import { Link as RouterLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { DsLink } from '../../../vendor/psei-ds/adapters/mui/DsLink';
import { useCurrentUser } from '../auth/useCurrentUser';
import { AssignedItems } from './AssignedItems';
import { MyTeams } from './MyTeams';
import { UpcomingMeetings } from './UpcomingMeetings';
import { useShortDates } from '../../i18n/shortDates';
import { todayInWarsaw } from './plan';
import { useDashboardSummary } from './useDashboardSummary';

export function DashboardPage() {
  const { t } = useTranslation();
  const summary = useDashboardSummary();
  const user = useCurrentUser().data;
  const dates = useShortDates();
  const today = todayInWarsaw();
  const name = summary.data?.current_user.display_name ?? user?.display_name;
  const data = summary.data;

  return (
    <Box
      component="main"
      sx={{
        p: 'var(--ds-spacing-8)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-spacing-6)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--ds-spacing-1)',
        }}
      >
        <Typography variant="h1" component="h1" sx={{ color: 'var(--ds-text-primary)' }}>
          {name ? t('home.greeting', { name: name.split(' ')[0] }) : t('topBar.dashboard')}
        </Typography>
        <Typography variant="body1" sx={{ color: 'var(--ds-text-secondary)' }}>
          {dates.today(today)}
        </Typography>
      </Box>

      {summary.isPending && <Loading />}

      {summary.isError && (
        <Alert
          severity="error"
          action={
            <Button
              color="error"
              variant="outlined"
              size="small"
              onClick={() => void summary.refetch()}
            >
              {t('home.retry')}
            </Button>
          }
        >
          {t('home.loadFailed')}
        </Alert>
      )}

      {data && data.teams.length === 0 && (
        <Paper>
          <Box
            sx={{
              p: 'var(--ds-spacing-6)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--ds-spacing-2)',
              alignItems: 'flex-start',
            }}
          >
            <Typography variant="body1" sx={{ color: 'var(--ds-text-primary)' }}>
              {t('home.noTeam')}
            </Typography>
            <DsLink component={RouterLink} to="/teams">
              {t('home.noTeamLink')}
            </DsLink>
          </Box>
        </Paper>
      )}

      {data && data.teams.length > 0 && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--ds-spacing-6)' }}>
            <UpcomingMeetings
              meetings={data.meetings}
              viewerEmail={data.current_user.email}
              today={today}
            />
            <AssignedItems items={data.assigned_items} />
          </Box>
          <MyTeams teams={data.teams} />
        </>
      )}

      {data && data.teams.length === 0 && data.assigned_items.length > 0 && (
        <AssignedItems items={data.assigned_items} />
      )}
    </Box>
  );
}

/** Placeholders in the sections' places while the summary is on its way. */
function Loading() {
  const { t } = useTranslation();
  const block = (height: string) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-2)', flex: 1 }}>
      <Skeleton variant="text" width="30%" />
      <Skeleton variant="rounded" height={height} />
    </Box>
  );
  return (
    <Box
      aria-busy="true"
      sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-6)' }}
    >
      <span className="visually-hidden" role="status">
        {t('home.loading')}
      </span>
      <Box sx={{ display: 'flex', gap: 'var(--ds-spacing-6)' }}>
        {block('calc(var(--ds-spacing-16) * 4)')}
        <Box sx={{ width: 480, flexShrink: 0, display: 'flex' }}>
          {block('calc(var(--ds-spacing-16) * 3)')}
        </Box>
      </Box>
      {block('calc(var(--ds-spacing-16) * 2)')}
    </Box>
  );
}
