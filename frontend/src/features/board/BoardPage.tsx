/**
 * A team's board (Figma: BM-app 23:606 / 34:1457): one meeting's metrics as
 * tiles beside the team's problems and tasks, and the way between its
 * meetings, its pulse check, its archive and its other pages.
 *
 * The pulse check and the archive keep their old look under the new header
 * until their own redesign.
 */
import { useCallback, useState } from 'react';
import {
  Link as RouterLink,
  Navigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import ListAltRoundedIcon from '@mui/icons-material/ListAltRounded';
import SlideshowRoundedIcon from '@mui/icons-material/SlideshowRounded';
import { DsLink } from '../../../vendor/psei-ds/adapters/mui/DsLink';
import type { Meeting } from '../../api/meetings';
import { metricLabel } from '../../api/metricLabel';
import type { MetricDefinition } from '../../api/metrics';
import { useHere } from '../../components/origin';
import { isNotFound } from '../../i18n/apiErrors';
import { useAuth } from '../auth/AuthProvider';
import { useIsAdmin } from '../auth/useCurrentUser';
import { useMeetings } from '../meetings/useMeetings';
import { useMetrics } from '../metrics/useMetrics';
import { teamAuthority } from '../teams/teamAuthority';
import { useTeam } from '../teams/useTeams';
import {
  HideNamesSwitch,
  MeetingBar,
  MoreMenu,
  TeamHeading,
  TeamTabs,
  type BoardTab,
} from './BoardHeader';
import { BoardSkeleton, TilesSkeleton } from './BoardSkeleton';
import { ArchivedView } from './items/ArchivedView';
import { ItemLists } from './items/ItemLists';
import { useProblems, useTasks } from './items/useItems';
import { meetingShown } from './meetingShown';
import { MetricDetail } from './MetricDetail';
import { MetricTiles, StatusSummary } from './MetricsOverview';
import { LoadFailure, Notice } from './Notice';
import { organizationToday } from './organizationDate';
import { PulseView } from './pulse/PulseView';
import { usePulse } from './pulse/usePulse';
import { RecordingDoneMessage } from './recording/RecordingDoneMessage';
import { recordingPath } from './recording/recordingLinks';
import { useBoard } from './useBoard';
import { useHiddenNames } from './useHiddenNames';

function viewOf(param: string | null): BoardTab {
  return param === 'pulse' || param === 'archived' ? param : 'metrics';
}

const PAGE = {
  p: 'var(--ds-spacing-8)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-spacing-6)',
} as const;

export function BoardPage() {
  const { teamId = '' } = useParams();
  const { t } = useTranslation();
  const isAdmin = useIsAdmin();
  const { email: signedInEmail } = useAuth();
  const team = useTeam(teamId);
  const meetings = useMeetings(teamId);
  const [search, setSearch] = useSearchParams();
  const location = useLocation();
  const here = useHere('board');
  const [today] = useState(() => organizationToday());
  const [detail, setDetail] = useState<MetricDefinition | null>(null);
  const [hideNames, setHideNames] = useHiddenNames();
  const [attention, setAttention] = useState(false);
  // The meetings whose pulse copy offer was declined: kept here, so leaving
  // the pulse view or the meeting does not bring it back.
  const [declined, setDeclined] = useState<ReadonlySet<string>>(() => new Set());
  const decline = useCallback(
    (meetingId: string) => setDeclined((before) => new Set(before).add(meetingId)),
    [],
  );

  const all = meetings.data?.meetings ?? [];
  const shown = meetingShown(all, search.get('meeting'), today);
  const view = viewOf(search.get('view'));
  const mode = search.get('mode');
  // An address naming a list or an item (`#tasks`, `#task-<id>`) wants the board.
  const namesList = /^#(problems|tasks|problem-.+|task-.+)$/.test(location.hash);
  const board = useBoard(teamId, shown?.id);
  // What an item may be linked to; independent of the meeting shown.
  const boardMetrics = useMetrics(teamId);
  // Fetched whichever view is open: the tab shows how many have answered.
  const pulse = usePulse(teamId, shown?.id);
  const archivedProblems = useProblems(teamId, 'archived').data;
  const archivedTasks = useTasks(teamId, 'archived').data;
  const teamPath = `/teams/${encodeURIComponent(teamId)}`;

  // The recording view and its readiness panel used to be part of the board:
  // their earlier addresses, bookmarked or sent to someone, lead to its page.
  if (view === 'metrics' && !namesList && (mode === 'record' || location.hash === '#readiness')) {
    return (
      <Navigate
        to={recordingPath(teamId, search.get('meeting') ?? undefined)}
        state={location.state}
        replace
      />
    );
  }

  // Both asked for: what the address names wins, and it stops asking for the other.
  if (namesList && mode === 'record') {
    const rest = new URLSearchParams(search);
    rest.delete('mode');
    return (
      <Navigate
        to={{ search: rest.toString(), hash: location.hash }}
        state={location.state}
        replace
      />
    );
  }

  if (team.isPending || meetings.isPending) {
    return (
      <Box component="main" sx={PAGE}>
        <BoardSkeleton />
      </Box>
    );
  }

  if (team.isError || meetings.isError) {
    return (
      <Box component="main" sx={PAGE}>
        {isNotFound(team.error) || isNotFound(meetings.error) ? (
          <Typography variant="h1">{t('board.notFound')}</Typography>
        ) : (
          <LoadFailure
            onRetry={() => {
              void team.refetch();
              void meetings.refetch();
            }}
          >
            {t('board.loadFailed')}
          </LoadFailure>
        )}
      </Box>
    );
  }

  // As the API decides it. The server refuses regardless; offering only what
  // the viewer may use is a courtesy.
  const viewer = team.data.members.find((member) => member.email === signedInEmail);
  const mayConfigure = teamAuthority(team.data, signedInEmail, isAdmin).configure;
  // Values, problems and tasks are meeting data: anyone on the team, or an administrator.
  const mayRecord = isAdmin || viewer !== undefined;
  // Membership alone: an administrator does not answer on a team's behalf.
  const mayAnswer = viewer !== undefined;
  /** The address of one of the board's views, on the meeting shown. */
  function searchOf(next: BoardTab, extra: Record<string, string> = {}): string {
    const params = new URLSearchParams({
      ...(shown && { meeting: shown.id }),
      ...(next !== 'metrics' && { view: next }),
      ...extra,
    });
    return params.size > 0 ? `${teamPath}?${params.toString()}` : teamPath;
  }

  /** Shows another meeting in the same view. */
  function show(meeting: Meeting) {
    setSearch({
      meeting: meeting.id,
      ...(view !== 'metrics' && { view }),
    });
  }

  const lists = (
    <ItemLists
      teamId={teamId}
      meetingId={shown?.id}
      members={team.data.members}
      // The metrics on the board, retired ones aside. Read from the board's own
      // list, so a team that has opened no meeting can link one too.
      metrics={(boardMetrics.data ?? [])
        .filter((metric) => !metric.retired)
        .map((metric) => ({ id: metric.id, name: metricLabel(metric) }))}
      mayChange={mayRecord}
      hideNames={hideNames}
      signedInEmail={signedInEmail}
    />
  );

  // Recording is offered only to those who may record here: anyone on the
  // team inside the editing window, an administrator - as a correction -
  // outside it. Everyone else may still list the values.
  const values =
    board.data?.editable && mayRecord
      ? 'record'
      : board.data && !board.data.editable && isAdmin
        ? 'correct'
        : 'list';

  const valuesAction = shown && board.data && board.data.metrics.length > 0 && (
    <Button
      component={RouterLink}
      to={recordingPath(teamId, shown.id)}
      state={hideNames ? { hideNames } : undefined}
      // One filled action on the page: with the pulse form open, it is its submit.
      variant={
        values === 'record' && !(view === 'pulse' && mode === 'answer') ? 'contained' : 'outlined'
      }
      size="medium"
      startIcon={values === 'list' ? <ListAltRoundedIcon /> : <EditRoundedIcon />}
    >
      {t(`board.${values}`)}
    </Button>
  );

  return (
    <Box component="main" sx={PAGE}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-4)' }}>
        <TeamHeading team={team.data} hideNames={hideNames}>
          {shown && (
            <Button
              component={RouterLink}
              to={`${teamPath}/presentation?meeting=${encodeURIComponent(shown.id)}`}
              state={hideNames ? { hideNames } : undefined}
              variant="outlined"
              size="medium"
              startIcon={<SlideshowRoundedIcon />}
            >
              {t('teamHeader.present')}
            </Button>
          )}
          {valuesAction}
          <MoreMenu
            teamPath={teamPath}
            answerSearch={
              mayAnswer && pulse.data?.editable ? searchOf('pulse', { mode: 'answer' }) : null
            }
            here={here}
          />
        </TeamHeading>
        <TeamTabs
          current={view}
          teamPath={teamPath}
          searchOf={searchOf}
          pulse={pulse.data}
          archived={
            archivedProblems && archivedTasks
              ? archivedProblems.length + archivedTasks.length
              : undefined
          }
          here={here}
        />
        {shown ? (
          <MeetingBar
            meetings={all}
            shown={shown}
            today={today}
            board={board.data}
            pulse={pulse.data}
            onShow={show}
          >
            <HideNamesSwitch checked={hideNames} onChange={setHideNames} />
          </MeetingBar>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <HideNamesSwitch checked={hideNames} onChange={setHideNames} />
          </Box>
        )}
      </Box>

      {view === 'archived' ? (
        <ArchivedView teamId={teamId} hideNames={hideNames} />
      ) : view === 'pulse' && shown ? (
        <PulseView
          key={shown.id}
          teamId={teamId}
          meeting={shown}
          mayAnswer={mayAnswer}
          answering={mode === 'answer'}
          onAnswering={(answering) =>
            setSearch({
              meeting: shown.id,
              view: 'pulse',
              ...(answering && { mode: 'answer' }),
            })
          }
          hideNames={hideNames}
          declined={declined}
          onDecline={decline}
        />
      ) : (
        <>
          {board.data && board.data.metrics.length > 0 && (
            <StatusSummary board={board.data} attention={attention} onAttention={setAttention} />
          )}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              gap: 'var(--ds-spacing-6)',
            }}
          >
            <Box sx={{ flex: '1 1 600px', minWidth: 0 }} data-testid="board-metrics">
              {!shown ? (
                <Notice
                  action={
                    <DsLink component={RouterLink} to={`${teamPath}/meetings`} state={here}>
                      {t('board.openMeetingLink')}
                    </DsLink>
                  }
                >
                  {t('board.noMeetings')}
                </Notice>
              ) : board.isError ? (
                <LoadFailure onRetry={() => void board.refetch()}>
                  {t('board.loadFailed')}
                </LoadFailure>
              ) : board.isPending ? (
                <TilesSkeleton />
              ) : board.data.metrics.length === 0 ? (
                <Notice
                  action={
                    mayConfigure && (
                      <DsLink component={RouterLink} to={`${teamPath}/metrics`} state={here}>
                        {t('board.configureLink')}
                      </DsLink>
                    )
                  }
                >
                  {t('board.noMetrics')}
                </Notice>
              ) : (
                <MetricTiles
                  board={board.data}
                  attention={attention}
                  hideNames={hideNames}
                  onDetail={setDetail}
                />
              )}
            </Box>
            <Box sx={{ width: 440, maxWidth: '100%', flexShrink: 0 }} data-testid="board-items">
              {lists}
            </Box>
          </Box>
        </>
      )}

      <RecordingDoneMessage teamId={teamId} />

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
    </Box>
  );
}
