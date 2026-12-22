/**
 * "Record values" (Figma: BM-app 64:1955, 65:2986, 66:2697, 67:3674, 67:4502
 * and their dark frames): one meeting's values on a page of their own. The
 * meeting is in the address, so a reload keeps it; the filter is not.
 */
import { useRef, useState, type ReactNode } from 'react';
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import EastRoundedIcon from '@mui/icons-material/EastRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import MonitorHeartRoundedIcon from '@mui/icons-material/MonitorHeartRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import WarningRoundedIcon from '@mui/icons-material/WarningRounded';
import { DsLink } from '../../../../vendor/psei-ds/adapters/mui/DsLink';
import type { Meeting } from '../../../api/meetings';
import type { MeetingBoard } from '../../../api/metrics';
import type { TeamDetail } from '../../../api/teams';
import { useHere } from '../../../components/origin';
import { isNotFound } from '../../../i18n/apiErrors';
import { useShortDates } from '../../../i18n/shortDates';
import { useAuth } from '../../auth/AuthProvider';
import { useIsAdmin } from '../../auth/useCurrentUser';
import { useMeetings } from '../../meetings/useMeetings';
import { boardQueryKey } from '../../metrics/useMetrics';
import { teamAuthority } from '../../teams/teamAuthority';
import { useTeam } from '../../teams/useTeams';
import { HideNamesSwitch } from '../BoardHeader';
import { meetingShown } from '../meetingShown';
import { LoadFailure, Notice } from '../Notice';
import { organizationToday } from '../organizationDate';
import { usePulse } from '../pulse/usePulse';
import { useBoard } from '../useBoard';
import { useHiddenNames } from '../useHiddenNames';
import { ReadinessStrip } from './ReadinessStrip';
import { recordingPath, type RecordingDone } from './recordingLinks';
import type { RecordingMode, RowState } from './RecordingRow';
import { RecordingTable } from './RecordingTable';

const PAGE = {
  p: 'var(--ds-spacing-8)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-spacing-6)',
} as const;

type Filter = 'mine' | 'missing' | 'all';

/** What was typed on a row in one of these states is nowhere but on the row. */
const UNSAVED: ReadonlySet<RowState> = new Set(['notANumber', 'commentNeeded', 'failed']);

/** The two meetings that take values, as the server decides it: the latest held and the next. */
function openMeetings(meetings: Meeting[], today: string): Meeting[] {
  const held = meetings.filter((meeting) => meeting.date <= today).at(-1);
  const coming = meetings.find((meeting) => meeting.date > today);
  return [held, coming].filter((meeting): meeting is Meeting => meeting !== undefined);
}

export function RecordingPage() {
  const { teamId = '' } = useParams();
  const { t } = useTranslation();
  const [search] = useSearchParams();
  const [today] = useState(() => organizationToday());
  const [hideNames, setHideNames] = useHiddenNames();
  const team = useTeam(teamId);
  const meetings = useMeetings(teamId);
  const all = meetings.data?.meetings ?? [];
  const shown = meetingShown(all, search.get('meeting'), today);
  const board = useBoard(teamId, shown?.id);
  const here = useHere('board');

  if (team.isError || meetings.isError || board.isError) {
    return (
      <Box component="main" sx={PAGE}>
        {isNotFound(team.error) || isNotFound(meetings.error) ? (
          <Typography variant="h1">{t('board.notFound')}</Typography>
        ) : (
          <LoadFailure
            onRetry={() => {
              void team.refetch();
              void meetings.refetch();
              if (shown) void board.refetch();
            }}
          >
            {t('recording.loadFailed')}
          </LoadFailure>
        )}
      </Box>
    );
  }
  if (team.data && meetings.data && !shown) {
    return (
      <Box component="main" sx={PAGE}>
        <Typography variant="h1">{t('board.record')}</Typography>
        <Notice
          action={
            <DsLink
              component={RouterLink}
              to={`/teams/${encodeURIComponent(teamId)}/meetings`}
              state={here}
            >
              {t('board.openMeetingLink')}
            </DsLink>
          }
        >
          {t('board.noMeetings')}
        </Notice>
      </Box>
    );
  }
  if (!team.data || !shown || !board.data) {
    return (
      <Box component="main" sx={PAGE}>
        <span className="visually-hidden" role="status">
          {t('recording.loading')}
        </span>
        <Skeleton variant="rounded" height="var(--ds-size-control-large)" />
        <Skeleton variant="rounded" height="calc(var(--ds-spacing-16) * 6)" />
      </Box>
    );
  }
  return (
    // Keyed: another meeting is another visit, with its own reason, filter and count.
    <Recording
      key={shown.id}
      team={team.data}
      meetings={all}
      meeting={shown}
      board={board.data}
      today={today}
      hideNames={hideNames}
      onHideNames={setHideNames}
    />
  );
}

function Recording({
  team,
  meetings,
  meeting,
  board,
  today,
  hideNames,
  onHideNames,
}: {
  team: TeamDetail;
  meetings: Meeting[];
  meeting: Meeting;
  board: MeetingBoard;
  today: string;
  hideNames: boolean;
  onHideNames: (hidden: boolean) => void;
}) {
  const { t } = useTranslation();
  const dates = useShortDates();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const here = useHere('board');
  const { email } = useAuth();
  const isAdmin = useIsAdmin();
  const pulse = usePulse(team.id, meeting.id).data;
  const [reason, setReason] = useState('');

  const viewer = email?.toLowerCase();
  // As the API decides it; the server refuses regardless.
  const mayRecord = isAdmin || team.members.some((member) => member.email === viewer);
  const mode: RecordingMode =
    board.editable && mayRecord ? 'edit' : !board.editable && isAdmin ? 'correct' : 'readOnly';
  const coming = meeting.date > today;
  const boardPath = `/teams/${encodeURIComponent(team.id)}?meeting=${encodeURIComponent(meeting.id)}`;
  const boardState = hideNames ? { hideNames } : undefined;

  // --- The filter ----------------------------------------------------------
  const ids = {
    mine: board.metrics
      .filter(({ metric }) => viewer !== undefined && metric.owner?.email.toLowerCase() === viewer)
      .map(({ metric }) => metric.id),
    missing: board.completeness.missing.map((metric) => metric.metric_id),
    all: board.metrics.map(({ metric }) => metric.id),
  } satisfies Record<Filter, string[]>;
  // What was listed when the filter was chosen stays listed: a row must not
  // vanish from under the hand that has just filled it in.
  const [{ filter, kept }, setListing] = useState<{ filter: Filter; kept: string[] }>(() => {
    const first: Filter = !board.editable
      ? 'all'
      : ids.mine.length > 0
        ? 'mine'
        : ids.missing.length > 0
          ? 'missing'
          : 'all';
    return { filter: first, kept: ids[first] };
  });
  const listed = new Set(filter === 'all' ? ids.all : kept);

  // --- What the rows are doing, for "Done" ---------------------------------
  const rows = useRef(new Map<string, RowState>());
  const recorded = useRef(new Set<string>());
  const finishing = useRef(false);

  function choose(next: Filter) {
    // Nor may a row that is saving, or holds something unsaved, be dropped.
    const busy = [...rows.current]
      .filter(([, state]) => state === 'saving' || UNSAVED.has(state))
      .map(([id]) => id);
    setListing({ filter: next, kept: [...ids[next], ...busy] });
  }

  function onState(metricId: string, state: RowState, hasValue?: boolean) {
    rows.current.set(metricId, state);
    if (state === 'saved') {
      if (hasValue) recorded.current.add(metricId);
      else recorded.current.delete(metricId);
    }
    if (finishing.current) finish();
  }

  function finish() {
    const states = [...rows.current];
    finishing.current = states.some(([, state]) => state === 'saving');
    if (finishing.current) return;
    const unsaved = states.find(([, state]) => UNSAVED.has(state));
    if (unsaved) {
      const [id, state] = unsaved;
      const row = document.querySelector(`[data-metric="${CSS.escape(id)}"]`);
      const cell = state === 'commentNeeded' ? 'comment' : 'value';
      row?.querySelector<HTMLElement>(`[data-cell="${cell}"] :is(input, button)`)?.focus();
      return;
    }
    // The board was read again after the last save; this render may predate it.
    const latest =
      queryClient.getQueryData<MeetingBoard>(boardQueryKey(team.id, meeting.id)) ?? board;
    const done: RecordingDone = {
      meetingId: meeting.id,
      recorded: recorded.current.size,
      missing: latest.completeness.missing.length,
    };
    void navigate(boardPath, {
      state: { ...boardState, ...(done.recorded > 0 && { recordingDone: done }) },
    });
  }

  // --- What the page says ---------------------------------------------------
  const when = { date: dates.meetingDate(meeting.date), time: dates.time(meeting.time) };
  const empty = board.metrics.length === 0;
  const other =
    mode === 'edit' && !empty
      ? openMeetings(meetings, today).find((candidate) => candidate.id !== meeting.id)
      : undefined;
  const moment = board.editable
    ? t(
        coming
          ? 'recording.before'
          : meeting.date === today
            ? 'recording.today'
            : 'recording.after',
      )
    : t(coming ? 'recording.notYet' : 'recording.closed');
  const what = empty
    ? null
    : t(
        mode === 'edit'
          ? 'recording.savesItself'
          : mode === 'correct'
            ? 'recording.asAdministrator'
            : 'recording.readOnly',
      );
  const current = t(
    mode === 'edit'
      ? 'board.record'
      : mode === 'correct'
        ? 'recording.crumbCorrect'
        : 'recording.crumbRead',
  );

  return (
    <Box component="main" sx={PAGE}>
      <Breadcrumbs aria-label={t('recording.breadcrumbs')}>
        <Link component={RouterLink} to={boardPath} state={boardState}>
          {team.name}
        </Link>
        <span aria-current="page">{current}</span>
      </Breadcrumbs>

      <Box
        component="header"
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ds-spacing-4)' }}
      >
        <Box
          sx={{
            flex: '1 1 320px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-spacing-1)',
          }}
        >
          <Typography variant="h1">
            {t(
              mode === 'correct'
                ? 'recording.headingCorrect'
                : coming || meeting.date === today
                  ? 'recording.headingComing'
                  : 'recording.headingHeld',
              when,
            )}
          </Typography>
          <Typography
            variant="body1"
            component="div"
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0 var(--ds-spacing-2)',
              color: 'var(--ds-text-secondary)',
            }}
          >
            {[moment, what].filter(Boolean).join(' · ')}
            {other && (
              <>
                <span aria-hidden>·</span>
                <DsLink
                  component={RouterLink}
                  to={recordingPath(team.id, other.id)}
                  state={boardState}
                  iconEnd={<EastRoundedIcon />}
                >
                  {t(other.date > today ? 'recording.toComing' : 'recording.toHeld', {
                    date: dates.dayMonth(other.date),
                  })}
                </DsLink>
              </>
            )}
          </Typography>
        </Box>
        {mode === 'readOnly' || empty ? (
          <Button
            component={RouterLink}
            to={boardPath}
            state={boardState}
            variant="outlined"
            size="medium"
            startIcon={<ArrowBackRoundedIcon />}
          >
            {t('board.showTiles')}
          </Button>
        ) : (
          <Button
            variant="contained"
            size="medium"
            startIcon={<CheckRoundedIcon />}
            onClick={() => {
              finishing.current = true;
              finish();
            }}
          >
            {t('recording.done')}
          </Button>
        )}
      </Box>

      {empty ? (
        <NoMetrics
          action={
            teamAuthority(team, email, isAdmin).configure && (
              <Button
                component={RouterLink}
                to={`/teams/${encodeURIComponent(team.id)}/metrics`}
                state={here}
                variant="outlined"
                size="medium"
                startIcon={<SettingsRoundedIcon />}
              >
                {t('recording.toSettings')}
              </Button>
            )
          }
        />
      ) : (
        <>
          {board.editable ? (
            <ReadinessStrip
              board={board}
              pulse={pulse}
              viewerEmail={email}
              hideNames={hideNames}
              coming={coming || meeting.date === today}
            />
          ) : mode === 'correct' ? (
            <>
              <Alert severity="warning" icon={<WarningRoundedIcon />}>
                <AlertTitle>{t('recording.correctTitle')}</AlertTitle>
                {t('recording.correctBody')}
              </Alert>
              <Paper>
                <Box sx={{ p: 'var(--ds-spacing-4)', maxWidth: 592 }}>
                  <TextField
                    id="correction-reason"
                    fullWidth
                    size="small"
                    label={t('recording.reasonLabel')}
                    helperText={t('recording.reasonHint')}
                    // Room for the label, which a small field has over it.
                    sx={{ mt: 'var(--ds-spacing-4)' }}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </Box>
              </Paper>
            </>
          ) : (
            <Alert severity="info" icon={<LockRoundedIcon />}>
              <AlertTitle>
                {t(coming ? 'recording.notYetTitle' : 'recording.frozenTitle')}
              </AlertTitle>
              {t(coming ? 'recording.notYetBody' : 'recording.frozenBody', {
                date: dates.dayMonth(meeting.date),
              })}
            </Alert>
          )}

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--ds-spacing-2)',
            }}
          >
            <ToggleButtonGroup
              size="medium"
              exclusive
              value={filter}
              aria-label={t('recording.filterLabel')}
              onChange={(_, next: Filter | null) => {
                if (next) choose(next);
              }}
            >
              <ToggleButton value="mine">
                {t('recording.mine', { count: ids.mine.length })}
              </ToggleButton>
              {board.editable && (
                <ToggleButton value="missing">
                  {t('recording.missing', { count: ids.missing.length })}
                </ToggleButton>
              )}
              <ToggleButton value="all">
                {t('recording.all', { count: ids.all.length })}
              </ToggleButton>
            </ToggleButtonGroup>
            <HideNamesSwitch checked={hideNames} onChange={onHideNames} />
          </Box>

          {ids.all.some((id) => listed.has(id)) ? (
            <RecordingTable
              teamId={team.id}
              board={board}
              listed={listed}
              mode={mode}
              reason={reason}
              hideNames={hideNames}
              onState={onState}
            />
          ) : (
            <Notice>{t(filter === 'mine' ? 'recording.noneMine' : 'recording.noneMissing')}</Notice>
          )}
        </>
      )}
    </Box>
  );
}

/** A team that measures nothing yet (67:4502). */
function NoMetrics({ action }: { action: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Paper>
      <Box
        sx={{
          px: 'var(--ds-spacing-6)',
          py: 'var(--ds-spacing-16)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 'var(--ds-spacing-4)',
        }}
      >
        <MonitorHeartRoundedIcon
          aria-hidden
          sx={{
            width: 'var(--ds-spacing-12)',
            height: 'var(--ds-spacing-12)',
            color: 'var(--ds-text-secondary)',
          }}
        />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-1)' }}>
          <Typography variant="h3" component="h2">
            {t('recording.noMetricsTitle')}
          </Typography>
          <Typography variant="body1" sx={{ color: 'var(--ds-text-secondary)' }}>
            {t('recording.noMetricsBody')}
          </Typography>
        </Box>
        {action}
      </Box>
    </Paper>
  );
}
