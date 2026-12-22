/**
 * The presentation mode (Figma: BM-app 72:3676, 72:4415, 72:4735, 74:4502 and
 * their dark frames): a team's board for a room or a shared screen, one
 * meeting at a time, without the application's header.
 *
 * The meeting and the view are in the address, so a reload keeps them; the
 * filters are not, as on the board. It never asks the browser for full
 * screen: that gets in the way of sharing a window, and F11 does it.
 */
import { type ReactNode, useEffect, useEffectEvent, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import MonitorHeartRoundedIcon from '@mui/icons-material/MonitorHeartRounded';
import type { Meeting } from '../../api/meetings';
import { metricLabel } from '../../api/metricLabel';
import type { MetricDefinition } from '../../api/metrics';
import { ThemeToggle } from '../../components/ThemeToggle';
import { PresentationBar } from '../../ds/local/PresentationBar';
import { tabCaption } from '../../ds/local/tabCaption';
import { isNotFound } from '../../i18n/apiErrors';
import { useShortDates } from '../../i18n/shortDates';
import { useAuth } from '../auth/AuthProvider';
import { useIsAdmin } from '../auth/useCurrentUser';
import { useDashboardSummary } from '../dashboard/useDashboardSummary';
import { useMeetings } from '../meetings/useMeetings';
import { useMetrics } from '../metrics/useMetrics';
import { useTeam } from '../teams/useTeams';
import { HideNamesSwitch } from './BoardHeader';
import { TilesSkeleton } from './BoardSkeleton';
import { ItemLists } from './items/ItemLists';
import { useProblems, useTasks } from './items/useItems';
import { meetingShown } from './meetingShown';
import { MetricDetail } from './MetricDetail';
import { CountedFilter, MetricTiles, StatusSummary, SummaryRow } from './MetricsOverview';
import { LoadFailure, Notice } from './Notice';
import { organizationToday } from './organizationDate';
import { PulseResultsView } from './pulse/PulseResultsView';
import { usePulse } from './pulse/usePulse';
import { useBoard } from './useBoard';
import { useHiddenNames } from './useHiddenNames';

type View = 'metrics' | 'items' | 'pulse';

function viewOf(param: string | null): View {
  return param === 'items' || param === 'pulse' ? param : 'metrics';
}

/** Whether something that Escape closes first is open: MUI's overlays or a native dialog. */
function overlayOpen(): boolean {
  return document.querySelector('.MuiModal-root, dialog[open]') !== null;
}

export function PresentationPage() {
  const { teamId = '' } = useParams();
  const { t } = useTranslation();
  const dates = useShortDates();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const [today] = useState(() => organizationToday());
  const team = useTeam(teamId);
  const meetings = useMeetings(teamId);
  const declarations = useDashboardSummary().data?.declarations;
  const all = meetings.data?.meetings ?? [];
  const shown = meetingShown(all, search.get('meeting'), today);
  const view = viewOf(search.get('view'));
  const board = useBoard(teamId, shown?.id);
  const pulse = usePulse(teamId, shown?.id);
  const problems = useProblems(teamId, 'active').data;
  const tasks = useTasks(teamId, 'active').data;
  const [hideNames, setHideNames] = useHiddenNames();
  const [attention, setAttention] = useState(false);
  const [detail, setDetail] = useState<MetricDefinition | null>(null);

  const teamPath = `/teams/${encodeURIComponent(teamId)}`;
  const shownId = shown?.id;
  const end = () => {
    void navigate(shownId ? `${teamPath}?meeting=${encodeURIComponent(shownId)}` : teamPath, {
      state: hideNames ? { hideNames } : undefined,
    });
  };
  const onEscape = useEffectEvent(end);

  useEffect(() => {
    // On the way down, before the overlay that is open handles the key and goes.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !overlayOpen()) onEscape();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  const searchOf = (next: View, meeting = shown) =>
    `?${new URLSearchParams({
      ...(meeting && { meeting: meeting.id }),
      ...(next !== 'metrics' && { view: next }),
    }).toString()}`;
  const index = shown ? all.indexOf(shown) : -1;
  const go = (meeting: Meeting | undefined) =>
    meeting ? () => setSearch(searchOf(view, meeting)) : undefined;

  const views = (
    <Tabs
      value={view}
      variant="scrollable"
      scrollButtons={false}
      aria-label={t('presentation.viewsLabel')}
    >
      <Tab
        value="metrics"
        component={RouterLink}
        to={searchOf('metrics')}
        label={tabCaption(
          <DashboardRoundedIcon />,
          board.data
            ? t('presentation.metrics', {
                recorded: board.data.completeness.recorded,
                total: board.data.completeness.total,
              })
            : t('presentation.metricsUnknown'),
        )}
      />
      <Tab
        value="items"
        component={RouterLink}
        to={searchOf('items')}
        label={tabCaption(
          <FactCheckRoundedIcon />,
          problems && tasks
            ? t('presentation.items', { count: problems.length + tasks.length })
            : t('presentation.itemsUnknown'),
        )}
      />
      <Tab
        value="pulse"
        component={RouterLink}
        to={searchOf('pulse')}
        label={tabCaption(
          <MonitorHeartRoundedIcon />,
          pulse.data
            ? t('teamHeader.pulse', {
                answered: pulse.data.answered,
                members: pulse.data.members,
              })
            : t('teamHeader.pulseUnknown'),
        )}
      />
    </Tabs>
  );

  let content: ReactNode;
  if (team.isPending || meetings.isPending) {
    content = <TilesSkeleton />;
  } else if (team.isError || meetings.isError) {
    content =
      isNotFound(team.error) || isNotFound(meetings.error) ? (
        <Notice>{t('board.notFound')}</Notice>
      ) : (
        <LoadFailure
          onRetry={() => {
            void team.refetch();
            void meetings.refetch();
          }}
        >
          {t('board.loadFailed')}
        </LoadFailure>
      );
  } else if (!shown) {
    content = <Notice>{t('board.noMeetings')}</Notice>;
  } else if (view === 'items') {
    content = <PresentedItems teamId={teamId} meetingId={shown.id} hideNames={hideNames} />;
  } else if (view === 'pulse') {
    content = pulse.isPending ? (
      <TilesSkeleton />
    ) : pulse.isError ? (
      <LoadFailure onRetry={() => void pulse.refetch()}>{t('pulse.loadFailed')}</LoadFailure>
    ) : (
      <PulseResultsView results={pulse.data} hideNames={hideNames} />
    );
  } else {
    content = board.isPending ? (
      <TilesSkeleton />
    ) : board.isError ? (
      <LoadFailure onRetry={() => void board.refetch()}>{t('board.loadFailed')}</LoadFailure>
    ) : board.data.metrics.length === 0 ? (
      <Notice>{t('board.noMetrics')}</Notice>
    ) : (
      <>
        <StatusSummary board={board.data} attention={attention} onAttention={setAttention} />
        <MetricTiles
          board={board.data}
          attention={attention}
          hideNames={hideNames}
          presentation
          onDetail={setDetail}
        />
      </>
    );
  }

  return (
    <>
      <PresentationBar
        declarations={declarations}
        team={team.data?.name ?? ''}
        meeting={shown ? dates.meetingDate(shown.date) : null}
        onPrevious={go(all[index - 1])}
        onNext={index >= 0 ? go(all[index + 1]) : undefined}
        views={shown && views}
        controls={
          <>
            <ThemeToggle />
            <HideNamesSwitch checked={hideNames} onChange={setHideNames} />
          </>
        }
        onEnd={end}
      />
      <Box
        component="main"
        sx={{ pt: 'var(--ds-spacing-6)', px: 'var(--ds-spacing-8)', pb: 'var(--ds-spacing-4)' }}
      >
        {/* A container of its own width: the tiles are a quarter of it, whatever the padding. */}
        <Box
          sx={{
            containerType: 'inline-size',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-spacing-6)',
          }}
        >
          {content}
        </Box>
      </Box>
      {detail && (
        <MetricDetail
          teamId={teamId}
          metric={detail}
          onClose={() => setDetail(null)}
          hideNames={hideNames}
          meeting={board.data?.meeting}
          entry={board.data?.metrics.find((entry) => entry.metric.id === detail.id)}
        />
      )}
    </>
  );
}

/** The problems and tasks, summed up, in two columns, or only the overdue ones. */
function PresentedItems({
  teamId,
  meetingId,
  hideNames,
}: {
  teamId: string;
  meetingId: string;
  hideNames: boolean;
}) {
  const { t } = useTranslation();
  const isAdmin = useIsAdmin();
  const { email } = useAuth();
  const members = useTeam(teamId).data?.members ?? [];
  const boardMetrics = useMetrics(teamId);
  const problems = useProblems(teamId, 'active').data;
  const tasks = useTasks(teamId, 'active').data;
  const [overdueOnly, setOverdueOnly] = useState(false);
  const overdue = [...(problems ?? []), ...(tasks ?? [])].filter((item) => item.overdue).length;

  return (
    <>
      {problems && tasks && (
        <SummaryRow
          filter={
            <CountedFilter
              label={t('presentation.itemsFilterLabel')}
              all={t('overview.all', { count: problems.length + tasks.length })}
              some={t('presentation.overdueFilter', { count: overdue })}
              value={overdueOnly}
              onChange={setOverdueOnly}
            />
          }
        >
          <li>
            <Chip
              variant="soft"
              size="medium"
              icon={<FactCheckRoundedIcon aria-hidden />}
              label={t('presentation.problems', { count: problems.length })}
            />
          </li>
          <li>
            <Chip
              variant="soft"
              size="medium"
              icon={<FactCheckRoundedIcon aria-hidden />}
              label={t('presentation.tasks', { count: tasks.length })}
            />
          </li>
          {overdue > 0 && (
            <li>
              <Chip
                variant="soft"
                color="error"
                size="medium"
                icon={<ErrorRoundedIcon aria-hidden />}
                label={t('presentation.overdueCount', { count: overdue })}
              />
            </li>
          )}
        </SummaryRow>
      )}
      <ItemLists
        teamId={teamId}
        meetingId={meetingId}
        members={members}
        metrics={(boardMetrics.data ?? [])
          .filter((metric) => !metric.retired)
          .map((metric) => ({ id: metric.id, name: metricLabel(metric) }))}
        mayChange={isAdmin || members.some((member) => member.email === email)}
        hideNames={hideNames}
        signedInEmail={email}
        presentation
        overdueOnly={overdueOnly}
      />
    </>
  );
}
