/**
 * The top of a team's board (Figma 23:606): who the team is with what can be
 * done, the tabs of the team's pages, and the bar that says which meeting is
 * shown and how it stands.
 */
import { useState, type ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import MonitorHeartRoundedIcon from '@mui/icons-material/MonitorHeartRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import WorkRoundedIcon from '@mui/icons-material/WorkRounded';
import { DsIconButton } from '../../../vendor/psei-ds/adapters/mui/DsIconButton';
import type { Meeting } from '../../api/meetings';
import type { MeetingBoard } from '../../api/metrics';
import type { PulseResults } from '../../api/pulse';
import type { TeamDetail } from '../../api/teams';
import type { OriginState } from '../../components/origin';
import { tabCaption } from '../../ds/local/tabCaption';
import { daysBetween, useShortDates } from '../../i18n/shortDates';

export function TeamHeading({
  team,
  hideNames,
  children,
}: {
  team: TeamDetail;
  hideNames: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const dates = useShortDates();
  const leader = team.members.find((member) => member.is_leader);
  const { schedule } = team.board;
  const about = [
    leader && !hideNames ? t('teamHeader.leader', { name: leader.display_name }) : null,
    t('teamRows.members', { count: team.members.length }),
    schedule
      ? t(`teamRows.schedule_${schedule.weekday}` as 'teamRows.schedule_1', {
          time: dates.time(schedule.time),
        })
      : t('teamRows.noSchedule'),
  ]
    .filter(Boolean)
    .join(' · ');
  return (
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
        <Typography variant="h1" sx={{ color: 'var(--ds-text-primary)' }}>
          {team.name}
        </Typography>
        <Typography variant="body1" sx={{ color: 'var(--ds-text-secondary)' }}>
          {about}
        </Typography>
      </Box>
      {children}
    </Box>
  );
}

/** The rarer ways on: the viewer's own answer and the team's other pages. */
export function MoreMenu({
  teamPath,
  answerSearch,
  here,
}: {
  teamPath: string;
  /** The address of the viewer's pulse check answer, where they may give one. */
  answerSearch: string | null;
  here: OriginState;
}) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);
  const item = (to: string, icon: ReactNode, text: string, state?: OriginState) => (
    <MenuItem component={RouterLink} to={to} state={state} onClick={close}>
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText>{text}</ListItemText>
    </MenuItem>
  );
  return (
    <>
      <DsIconButton
        icon={<MoreVertRoundedIcon />}
        color="dark"
        variant="text"
        size="medium"
        aria-label={t('teamHeader.more')}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        aria-controls="board-more"
        onClick={(event) => setAnchor(event.currentTarget)}
      />
      <Menu
        id="board-more"
        anchorEl={anchor}
        open={anchor !== null}
        onClose={close}
        slotProps={{ list: { dense: true } }}
      >
        {answerSearch !== null &&
          item(answerSearch, <MonitorHeartRoundedIcon />, t('teamHeader.pulseAnswer'))}
        {item(`${teamPath}/members`, <GroupsRoundedIcon />, t('teamHeader.members'), here)}
        {item(
          `${teamPath}/projects-and-products`,
          <WorkRoundedIcon />,
          t('teamHeader.projectsAndProducts'),
          here,
        )}
      </Menu>
    </>
  );
}

export type BoardTab = 'metrics' | 'pulse' | 'archived';

export function TeamTabs({
  current,
  teamPath,
  searchOf,
  pulse,
  archived,
  here,
}: {
  current: BoardTab;
  teamPath: string;
  /** The address of one of the board's own views, on the meeting shown. */
  searchOf: (view: BoardTab) => string;
  pulse: PulseResults | undefined;
  archived: number | undefined;
  here: OriginState;
}) {
  const { t } = useTranslation();
  return (
    <Box component="nav" aria-label={t('teamHeader.tabsLabel')}>
      <Tabs
        value={current}
        variant="scrollable"
        scrollButtons={false}
        aria-label={t('teamHeader.tabsLabel')}
      >
        <Tab
          value="metrics"
          component={RouterLink}
          to={searchOf('metrics')}
          label={tabCaption(<DashboardRoundedIcon />, t('teamHeader.board'))}
        />
        <Tab
          value="pulse"
          component={RouterLink}
          to={searchOf('pulse')}
          label={tabCaption(
            <MonitorHeartRoundedIcon />,
            pulse
              ? t('teamHeader.pulse', { answered: pulse.answered, members: pulse.members })
              : t('teamHeader.pulseUnknown'),
          )}
        />
        <Tab
          value="archived"
          component={RouterLink}
          to={searchOf('archived')}
          label={tabCaption(
            <Inventory2RoundedIcon />,
            archived === undefined
              ? t('teamHeader.archiveUnknown')
              : t('teamHeader.archive', { count: archived }),
          )}
        />
        <Tab
          value="meetings"
          component={RouterLink}
          to={`${teamPath}/meetings`}
          state={here}
          label={tabCaption(<EventRoundedIcon />, t('teamHeader.meetings'))}
        />
        <Tab
          value="settings"
          component={RouterLink}
          to={`${teamPath}/metrics`}
          state={here}
          label={tabCaption(<SettingsRoundedIcon />, t('teamHeader.settings'))}
        />
      </Tabs>
    </Box>
  );
}

export function HideNamesSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <FormControlLabel
      sx={{ m: 0, flexShrink: 0 }}
      control={
        <Switch
          size="small"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
      }
      label={t('meetingBar.hideNames')}
    />
  );
}

/** How the meeting stands: "Held · 6 of 7 values in · Pulse Check 4 of 4". */
function useMeetingState(
  meeting: Meeting,
  today: string,
  board: MeetingBoard | undefined,
  pulse: PulseResults | undefined,
): string {
  const { t } = useTranslation();
  if (!board || !pulse) return '';
  const days = daysBetween(today, meeting.date);
  const when =
    days === 0
      ? t('upcoming.today')
      : days === 1
        ? t('upcoming.tomorrow')
        : t('upcoming.inDays', { count: days });
  const state =
    days < 0
      ? t(board.editable ? 'meetingBar.held' : 'meetingBar.heldReadOnly')
      : t(board.editable ? 'meetingBar.open' : 'meetingBar.planned', { when });
  return t('meetingBar.state', {
    state,
    recorded: board.completeness.recorded,
    total: board.completeness.total,
    answered: pulse.answered,
    members: pulse.members,
  });
}

export function MeetingBar({
  meetings,
  shown,
  today,
  board,
  pulse,
  onShow,
  children,
}: {
  /** Earliest first, as the API lists them. */
  meetings: Meeting[];
  shown: Meeting;
  today: string;
  board: MeetingBoard | undefined;
  pulse: PulseResults | undefined;
  onShow: (meeting: Meeting) => void;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const dates = useShortDates();
  const state = useMeetingState(shown, today, board, pulse);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const index = meetings.indexOf(shown);
  const nameOf = (meeting: Meeting) =>
    t('board.meetingOn', {
      date: dates.meetingDate(meeting.date),
      time: dates.time(meeting.time),
    });
  const step = (by: -1 | 1, icon: ReactNode, label: string) => {
    const target = meetings[index + by];
    return (
      <DsIconButton
        icon={icon}
        color="dark"
        variant="outlined"
        size="medium"
        aria-label={label}
        disabled={!target}
        onClick={() => target && onShow(target)}
      />
    );
  };

  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}
    >
      <Box
        role="group"
        aria-label={t('board.navigatorLabel')}
        sx={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}
      >
        {step(-1, <ChevronLeftRoundedIcon />, t('board.previousMeeting'))}
        <Button
          color="dark"
          variant="outlined"
          size="medium"
          endIcon={<ExpandMoreRoundedIcon />}
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          aria-controls="board-meetings"
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{ minWidth: 0 }}
        >
          <Typography component="span" variant="inherit" noWrap>
            {nameOf(shown)}
          </Typography>
        </Button>
        {step(1, <ChevronRightRoundedIcon />, t('board.nextMeeting'))}
      </Box>
      <Menu
        id="board-meetings"
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        slotProps={{
          list: { 'aria-label': t('board.navigatorLabel') },
          paper: { sx: { maxHeight: 'calc(var(--ds-size-control-medium) * 9)' } },
        }}
      >
        {[...meetings].reverse().map((meeting) => (
          <MenuItem
            key={meeting.id}
            role="menuitemradio"
            aria-checked={meeting.id === shown.id}
            selected={meeting.id === shown.id}
            onClick={() => {
              setAnchor(null);
              onShow(meeting);
            }}
          >
            {nameOf(meeting)}
          </MenuItem>
        ))}
      </Menu>
      <Typography
        variant="caption"
        component="p"
        data-testid="meeting-state"
        sx={{ flex: '1 1 240px', color: 'var(--ds-text-secondary)' }}
      >
        {state}
      </Typography>
      {children}
    </Box>
  );
}
