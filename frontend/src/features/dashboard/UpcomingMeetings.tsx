/**
 * "Upcoming meetings": the viewer's next three meetings, each drawn as its
 * plan says (expanded, short or proposed), with the viewer's tasks and the
 * page's one filled action. Figma: frames 115:6997, 124:7252, 150:9701,
 * 150:10030.
 */
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import EastRoundedIcon from '@mui/icons-material/EastRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import MonitorHeartRoundedIcon from '@mui/icons-material/MonitorHeartRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import PlaylistAddCheckRoundedIcon from '@mui/icons-material/PlaylistAddCheckRounded';
import { DsLink } from '../../../vendor/psei-ds/adapters/mui/DsLink';
import type { DashboardMeeting, OwnMetric } from '../../api/dashboard';
import { useHere, type OriginState } from '../../components/origin';
import { describeFailure } from '../../i18n/apiErrors';
import { Section } from '../../ds/local/SectionHeader';
import { recordingPath } from '../board/recording/recordingLinks';
import { useOpenMeeting } from '../meetings/useMeetings';
import { daysBetween, useShortDates } from '../../i18n/shortDates';
import {
  MEETING_LIMIT,
  doneFor,
  planMeetings,
  progressOf,
  type PlannedMeeting,
  type ViewerTask,
} from './plan';
import { DASHBOARD_QUERY_KEY } from './useDashboardSummary';

/** Where each step lands: on the board or in the recording view. */
const board = (meeting: DashboardMeeting) =>
  `/teams/${encodeURIComponent(meeting.team_id)}?meeting=${encodeURIComponent(meeting.meeting_id ?? '')}`;
const ADDRESS = {
  record: (meeting: DashboardMeeting) =>
    recordingPath(meeting.team_id, meeting.meeting_id ?? undefined),
  pulse: (meeting: DashboardMeeting) => `${board(meeting)}&view=pulse&mode=answer`,
  board,
  // The recording view says who still owes data.
  readiness: (meeting: DashboardMeeting) =>
    recordingPath(meeting.team_id, meeting.meeting_id ?? undefined),
};

/** "PC-2026-07 · Status projektu": the label `metricLabel()` writes. */
const label = (metric: OwnMetric) => {
  const parent = metric.project_code ?? metric.product_name;
  return parent ? `${parent} · ${metric.name}` : metric.name;
};

/**
 * `text` with the project code in it set in the code typeface: an identifier,
 * as the appearance requirement asks. A product's name is a name, not code.
 */
function withCode(text: string, code: string | null): ReactNode {
  if (!code) return text;
  const at = text.indexOf(code);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <Box component="span" data-identifier sx={{ fontFamily: 'var(--ds-fontFamilyCode)' }}>
        {code}
      </Box>
      {text.slice(at + code.length)}
    </>
  );
}

export function UpcomingMeetings({
  meetings,
  viewerEmail,
  today,
}: {
  meetings: DashboardMeeting[];
  viewerEmail: string;
  /** Today on the organization's clock, for "(za 5 dni)". */
  today: string;
}) {
  const { t } = useTranslation();
  const here = useHere('dashboard');
  const plan = planMeetings(meetings);

  return (
    <Section id="upcoming-heading" title={t('upcoming.heading')}>
      <Paper>
        <Box
          sx={{
            p: 'var(--ds-spacing-6)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-spacing-4)',
          }}
        >
          {plan.rows.length === 0 && (
            <Typography variant="bodyCompact" sx={{ color: 'var(--ds-text-secondary)' }}>
              {t('upcoming.empty')}
            </Typography>
          )}
          {plan.rows.map((row, index) => (
            <Box
              // A team has one meeting per date at most. Keyed by date rather
              // than id, a proposed row that turns out to have been opened
              // meanwhile stays the same row.
              key={`${row.meeting.team_id}-${row.meeting.date}`}
              sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-4)' }}
            >
              {index > 0 && <Divider />}
              {row.shape === 'proposed' ? (
                <ProposedRow meeting={row.meeting} />
              ) : (
                <OpenedRow row={row} viewerEmail={viewerEmail} today={today} here={here} />
              )}
            </Box>
          ))}
          {plan.total > MEETING_LIMIT && (
            <Box>
              <DsLink
                component={RouterLink}
                to="/my-meetings"
                state={here}
                iconEnd={<EastRoundedIcon />}
              >
                {t('upcoming.all', { count: plan.total })}
              </DsLink>
            </Box>
          )}
        </Box>
      </Paper>
    </Section>
  );
}

/** The team in `body/mediumStrong` over its date and time in `body/compact`. */
function MeetingText({ team, when }: { team: string; when: string }) {
  return (
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
      <Typography variant="subtitle2" component="h3" sx={{ color: 'var(--ds-text-primary)' }}>
        {team}
      </Typography>
      <Typography variant="bodyCompact" sx={{ color: 'var(--ds-text-secondary)' }}>
        {when}
      </Typography>
    </Box>
  );
}

function OpenedRow({
  row,
  viewerEmail,
  today,
  here,
}: {
  row: PlannedMeeting;
  viewerEmail: string;
  today: string;
  here: OriginState;
}) {
  const { t } = useTranslation();
  const dates = useShortDates();
  const { meeting } = row;
  const days = daysBetween(today, meeting.date);
  const relative =
    days <= 0
      ? t('upcoming.today')
      : days === 1
        ? t('upcoming.tomorrow')
        : t('upcoming.inDays', { count: days });
  const when = `${t('upcoming.when', {
    date: dates.meetingDay(meeting.date),
    time: dates.time(meeting.start_time),
  })} (${relative})`;
  const hostIsViewer = meeting.host?.toLowerCase() === viewerEmail.toLowerCase();
  const owing =
    meeting.owing === 0
      ? t('upcoming.owingNone')
      : t('upcoming.owing', { count: meeting.owing ?? 0 });
  const progress = `${t('upcoming.progress', {
    recorded: meeting.recorded ?? 0,
    total: meeting.total ?? 0,
    answers: meeting.pulse_answers ?? 0,
    members: meeting.members ?? 0,
  })} · ${owing}`;

  const link = (
    to: string,
    children: ReactNode,
    look: 'filled' | 'outlined' | 'ghost',
    icon?: ReactNode,
    size: 'small' | 'medium' = 'medium',
  ) => (
    <Button
      component={RouterLink}
      to={to}
      state={here}
      variant={look === 'filled' ? 'contained' : look === 'outlined' ? 'outlined' : 'text'}
      size={size}
      startIcon={icon}
    >
      {children}
    </Button>
  );

  return (
    <Box
      component="article"
      aria-label={`${meeting.team}, ${when}`}
      sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-3)' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}>
        <MeetingText team={meeting.team} when={when} />
        {meeting.host !== null &&
          (hostIsViewer ? (
            <Chip
              variant="soft"
              color="info"
              size="small"
              icon={<PersonRoundedIcon aria-hidden />}
              label={t('upcoming.youHost')}
            />
          ) : (
            <Chip
              variant="outlined"
              size="small"
              label={t('upcoming.host', { name: meeting.host_display_name ?? meeting.host })}
            />
          ))}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-1)' }}>
        <LinearProgress
          variant="determinate"
          value={progressOf(meeting)}
          aria-label={t('upcoming.progressLabel')}
        />
        <Typography variant="caption" sx={{ color: 'var(--ds-text-secondary)' }}>
          {progress}
        </Typography>
      </Box>

      {row.shape === 'expanded' && row.tasks.length > 0 && <TasksBlock row={row} here={here} />}
      {row.shape === 'expanded' && row.nearest && row.tasks.length === 0 && (
        <Done meeting={meeting} />
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-spacing-2)' }}>
        {meeting.today &&
          link(
            ADDRESS.board(meeting),
            t('upcoming.start'),
            row.primary === 'start' ? 'filled' : 'outlined',
            <PlayArrowRoundedIcon />,
          )}
        {row.nearest &&
          link(
            ADDRESS.readiness(meeting),
            t('upcoming.readiness'),
            row.primary === 'readiness' ? 'filled' : 'outlined',
            <PlaylistAddCheckRoundedIcon />,
          )}
        {!meeting.today &&
          link(ADDRESS.board(meeting), t('upcoming.openBoard'), 'ghost', <DashboardRoundedIcon />)}
      </Box>
    </Box>
  );
}

/** The viewer's tasks on `primary/subtle`, one row each, a separator between. */
function TasksBlock({ row, here }: { row: PlannedMeeting; here: OriginState }) {
  const { t } = useTranslation();
  const { meeting } = row;

  const describe = (task: ViewerTask) => {
    if (task.kind === 'pulse') {
      return {
        icon: <MonitorHeartRoundedIcon />,
        title: t('tasks.pulse'),
        meta: t('tasks.pulseMeta'),
        action: t('tasks.pulseAction'),
        to: ADDRESS.pulse(meeting),
      };
    }
    if (task.kind === 'value') {
      return {
        icon: <EditRoundedIcon />,
        title: task.metric.value_domain === 'rag' ? t('tasks.recordRag') : t('tasks.recordValue'),
        meta: withCode(`${label(task.metric)} · ${t('tasks.owner')}`, task.metric.project_code),
        action: t('tasks.recordOne'),
        to: ADDRESS.record(meeting),
      };
    }
    const names = task.metrics
      .slice(0, 2)
      .map((metric) => metric.name)
      .join(', ');
    const rest = task.metrics.length - 2;
    return {
      icon: <EditRoundedIcon />,
      title: t('tasks.recordValues', { count: task.metrics.length }),
      meta: `${rest > 0 ? t('tasks.andMore', { names, count: rest }) : names} · ${t('tasks.owner')}`,
      action: t('tasks.recordMany'),
      to: ADDRESS.record(meeting),
    };
  };

  return (
    <Box
      role="list"
      aria-label={t('tasks.label')}
      sx={{
        backgroundColor: 'var(--ds-primary-subtle)',
        borderRadius: 'var(--ds-radius-surface)',
        p: 'var(--ds-spacing-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-spacing-3)',
      }}
    >
      {row.tasks.map((task, index) => {
        const { icon, title, meta, action, to } = describe(task);
        const filled = row.primary === 'task' && index === 0;
        return (
          <Box
            key={task.kind}
            sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-3)' }}
          >
            {index > 0 && <Divider sx={{ borderColor: 'var(--ds-border-default)' }} />}
            <Box
              role="listitem"
              data-task={task.kind}
              sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-3)' }}
            >
              <Box
                aria-hidden
                sx={{
                  display: 'flex',
                  color: 'var(--ds-text-secondary)',
                  '& svg': { width: 'var(--ds-spacing-5)', height: 'var(--ds-spacing-5)' },
                }}
              >
                {icon}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="bodyCompactStrong" sx={{ color: 'var(--ds-text-primary)' }}>
                  {title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--ds-text-secondary)' }}>
                  {meta}
                </Typography>
              </Box>
              <Button
                component={RouterLink}
                to={to}
                state={here}
                size="small"
                variant={filled ? 'contained' : 'outlined'}
              >
                {action}
              </Button>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

/** Nothing left for the viewer at the nearest meeting: what they did, in a success message. */
function Done({ meeting }: { meeting: DashboardMeeting }) {
  const { t } = useTranslation();
  const done = doneFor(meeting);
  const parts: string[] = [];
  const [only] = done.metrics;
  if (done.metrics.length === 1 && only) {
    parts.push(
      only.value_domain === 'rag'
        ? t('tasks.doneRag', { name: only.project_code ?? only.product_name ?? only.name })
        : t('tasks.doneValue', { name: label(only) }),
    );
  }
  if (done.metrics.length > 1) parts.push(t('tasks.doneValues', { count: done.metrics.length }));
  if (done.pulse) parts.push(t('tasks.donePulse'));

  return (
    <Alert severity="success">
      <AlertTitle>{t('tasks.doneTitle')}</AlertTitle>
      {parts.length > 0 && withCode(`${parts.join(', ')}.`, only?.project_code ?? null)}
    </Alert>
  );
}

/** A date the schedule proposes, with the one action that opens it. */
function ProposedRow({ meeting }: { meeting: DashboardMeeting }) {
  const { t } = useTranslation();
  const dates = useShortDates();
  const queryClient = useQueryClient();
  const open = useOpenMeeting(meeting.team_id);
  const time = dates.time(meeting.start_time);
  const when = `${t('upcoming.when', { date: dates.meetingDay(meeting.date), time })} · ${t('upcoming.proposed')}`;

  const openIt = async () => {
    try {
      await open.mutateAsync({ date: meeting.date, time });
    } finally {
      // Opened, or opened by someone else meanwhile: either way the list now
      // has an opened meeting on that date.
      await queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    }
  };

  return (
    <Box
      component="article"
      aria-label={`${meeting.team}, ${when}`}
      sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-2)' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}>
        <MeetingText team={meeting.team} when={when} />
        <Button
          variant="outlined"
          size="small"
          startIcon={<EventRoundedIcon />}
          loading={open.isPending}
          onClick={() => void openIt().catch(() => undefined)}
        >
          {t('upcoming.openMeeting')}
        </Button>
      </Box>
      {open.isError && (
        <Alert severity="error" role="alert">
          {describeFailure(t, open.error)}
        </Alert>
      )}
    </Box>
  );
}
