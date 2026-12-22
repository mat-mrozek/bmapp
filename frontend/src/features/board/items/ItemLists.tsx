import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EastRoundedIcon from '@mui/icons-material/EastRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import { DsLink } from '../../../../vendor/psei-ds/adapters/mui/DsLink';
import type { ItemKind, ItemMetric, ProblemRead, Stage, TaskRead } from '../../../api/items';
import type { Member } from '../../../api/teams';
import { Section } from '../../../ds/local/SectionHeader';
import { describeFailure } from '../../../i18n/apiErrors';
import { ConfirmCloseDialog } from './ConfirmCloseDialog';
import { ItemDialog, type DialogTarget } from './ItemDialog';
import { ItemEntry } from './ItemEntry';
import {
  itemListQueryKey,
  useChangeProblem,
  useChangeTask,
  useProblems,
  useTasks,
} from './useItems';

/** The address fragment that names each list: `/teams/:id#problems`. */
const anchors: Record<ItemKind, string> = { problem: 'problems', task: 'tasks' };

/** The fragment that names one item, `#task-<id>`: the id its entry carries. */
const ITEM_FRAGMENT = /^(problem|task)-(.+)$/;

/** The item asked about before it closes, and where its entry stood in its list. */
type Closing = ({ kind: 'problem'; item: ProblemRead } | { kind: 'task'; item: TaskRead }) & {
  index: number;
};

/** Where focus goes once a closed item has left its list . */
interface FocusAfterClose {
  kind: ItemKind;
  id: string;
  index: number;
}

const headingIdOf = (kind: ItemKind) => `items-${kind}-heading`;
const busyKey = (kind: ItemKind, id: string) => `${kind}:${id}`;

/** The menu controls of a list, in the order shown, found again after any refetch. */
function menusOf(kind: ItemKind): HTMLElement[] {
  const section = document.getElementById(anchors[kind]);
  return section ? Array.from(section.querySelectorAll<HTMLElement>('[data-item-id]')) : [];
}

function indexOf(kind: ItemKind, id: string): number {
  return menusOf(kind).findIndex((menu) => menu.dataset.itemId === id);
}

/**
 * The team's active problems and tasks: beside the metric tiles on the board
 * (Figma 23:606), in two columns in the presentation mode (72:4735). The lists are the items as they are now, whichever
 * meeting is shown: a stage has no history to show it as it was then. The
 * meeting shown only decides which entries are new and what was closed at it.
 */
export function ItemLists({
  teamId,
  meetingId,
  members,
  metrics,
  mayChange,
  hideNames = false,
  signedInEmail,
  presentation = false,
  overdueOnly = false,
}: {
  teamId: string;
  meetingId: string | undefined;
  members: Member[];
  metrics: ItemMetric[];
  /** Whether the viewer may raise and change the team's items. */
  mayChange: boolean;
  /** Names hidden for screen sharing: no entry names who is responsible. */
  hideNames?: boolean;
  /** Who is looking, for "Only mine". */
  signedInEmail?: string | null;
  /** Two columns of taller rows, for a room. */
  presentation?: boolean;
  overdueOnly?: boolean;
}) {
  const { t } = useTranslation();
  const problems = useProblems(teamId, 'active');
  const tasks = useTasks(teamId, 'active');
  const archivedProblems = useProblems(teamId, 'archived');
  const archivedTasks = useTasks(teamId, 'archived');
  const changeProblem = useChangeProblem(teamId);
  const changeTask = useChangeTask(teamId);
  const [dialog, setDialog] = useState<DialogTarget | null>(null);
  const [closing, setClosing] = useState<Closing | null>(null);
  // Each opening starts from the item as it is then.
  const [opened, setOpened] = useState(0);
  const queryClient = useQueryClient();
  // Per entry, since the one mutation per kind cannot say which row is saving.
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());
  // A new node per message, so the same text twice is read twice.
  const [announcement, setAnnouncement] = useState({ text: '', count: 0 });
  // Set with the change that closes an item; acted on once the list shows it gone.
  const focusAfterClose = useRef<FocusAfterClose | null>(null);
  // Where the entry open in the dialog stood, should the dialog close it.
  const dialogIndex = useRef(-1);
  const location = useLocation();
  const { hash, state } = location;
  const navigate = useNavigate();
  // Off whenever the board is opened, and in neither the address nor storage:
  // the board is mostly shown to the whole team, where it must list every item.
  // The one exception is the dashboard's "All my items", which says so in the
  // location state. The browser keeps that state across a reload, so it is
  // taken out of the history entry once read: a reload turns the filter off.
  const openedMine = (state as { mine?: unknown } | null)?.mine === true;
  const [mine, setMine] = useState<Record<ItemKind, boolean>>({
    problem: openedMine,
    task: openedMine,
  });
  useEffect(() => {
    if (!openedMine) return;
    const rest = { ...(state as Record<string, unknown>) };
    delete rest.mine;
    void navigate(location, { replace: true, state: rest });
  }, [openedMine, state, location, navigate]);
  const scrolledTo = useRef<string | null>(null);
  const named = hash.slice(1);
  const isList = named === anchors.problem || named === anchors.task;
  const namedItem = ITEM_FRAGMENT.exec(named);
  const namedKind = namedItem?.[1] as ItemKind | undefined;
  const namedId = namedItem ? decodeURIComponent(namedItem[2]!) : undefined;
  // Both, since the problems list above the tasks moves them as it fills.
  const loaded = !problems.isPending && !tasks.isPending;
  const namedReady = (isList || namedItem !== null) && loaded;
  const namedQuery = namedKind === 'problem' ? problems : tasks;
  // Not among the active items: closed since, or never one of the team's.
  const namedGone =
    namedKind !== undefined &&
    namedQuery.data !== undefined &&
    !namedQuery.data.some((item) => item.id === namedId);

  // Brought into view once the lists have their entries, not on mount: they
  // arrive later and would push the list away again. Once per fragment, so a
  // reader scrolling on is not pulled back by a refetch.
  useEffect(() => {
    if (!namedReady) {
      if (!isList && !namedKind) scrolledTo.current = null;
      return;
    }
    if (scrolledTo.current === named) return;
    scrolledTo.current = named;
    if (!namedKind) {
      document.getElementById(named)?.scrollIntoView({ block: 'start' });
      return;
    }
    const entry = namedGone ? null : document.getElementById(`${namedKind}-${namedId}`);
    if (!entry) {
      document.getElementById(anchors[namedKind])?.scrollIntoView({ block: 'start' });
      return;
    }
    entry.scrollIntoView({ block: 'center' });
    // The summary button, the entry's first control, when the viewer may
    // change items; else the entry itself, which then takes focus.
    const target = entry.querySelector<HTMLElement>('button') ?? entry;
    target.focus({ preventScroll: true });
  }, [named, isList, namedKind, namedId, namedGone, namedReady]);

  // Once the closed item has left the rendered list and no dialog is open,
  // focus the entry now in its place, else the one before, else the heading.
  // In a frame, so it lands after the modal's own cleanup has restored focus
  // to the closed entry's control, which is gone.
  useEffect(() => {
    if (!focusAfterClose.current || dialog || closing) return;
    const { kind, id, index } = focusAfterClose.current;
    const shown = (kind === 'problem' ? problems : tasks).data;
    if (!shown || shown.some((item) => item.id === id)) return;
    focusAfterClose.current = null;
    requestAnimationFrame(() => {
      const menus = menusOf(kind);
      const target = menus[Math.max(0, Math.min(index, menus.length - 1))];
      (target ?? document.getElementById(headingIdOf(kind)))?.focus();
    });
  }, [dialog, closing, problems, tasks]);

  function announce(text: string) {
    setAnnouncement((current) => ({ text, count: current.count + 1 }));
  }

  function markBusy(key: string, on: boolean) {
    setBusy((current) => {
      const changed = new Set(current);
      if (on) changed.add(key);
      else changed.delete(key);
      return changed;
    });
  }

  function announceClosed(summary: string) {
    announce(t('items.announceClosed', { summary }));
  }

  function open(target: DialogTarget) {
    dialogIndex.current = target.item ? indexOf(target.kind, target.item.id) : -1;
    setDialog(target);
    setOpened((count) => count + 1);
  }

  /**
   * The dialog closes on a cancel and after a save. A save that closed the
   * item has already refetched, so the item is missing from the cached list.
   */
  function closeDialog() {
    const target = dialog;
    setDialog(null);
    const item = target?.item;
    if (!target || !item) return;
    const active = queryClient.getQueryData<(ProblemRead | TaskRead)[]>(
      itemListQueryKey(teamId, target.kind, 'active'),
    );
    if (active && !active.some((entry) => entry.id === item.id)) {
      announceClosed(item.summary);
      focusAfterClose.current = { kind: target.kind, id: item.id, index: dialogIndex.current };
    }
  }

  /** Sets the stage chosen from the menu; the last one closes the item, so it asks first. */
  function setStage(kind: ItemKind, item: ProblemRead | TaskRead, stage: Stage) {
    const mutation = kind === 'problem' ? changeProblem : changeTask;
    if (stage === 'act') {
      // The confirmation shares the mutation; an earlier change's failure is not this one's.
      mutation.reset();
      const index = indexOf(kind, item.id);
      setClosing(
        kind === 'problem'
          ? { kind, item: item as ProblemRead, index }
          : { kind: 'task', item: item as TaskRead, index },
      );
      return;
    }
    const key = busyKey(kind, item.id);
    markBusy(key, true);
    mutation
      .mutateAsync({ id: item.id, change: { stage } })
      .then(() =>
        announce(t('items.announceStep', { summary: item.summary, stage: t(`pdca.${stage}`) })),
      )
      // The mutation holds the failure, shown above the lists.
      .catch(() => undefined)
      .finally(() => markBusy(key, false));
  }

  function confirmClose() {
    if (!closing) return;
    const { kind, item, index } = closing;
    const mutation = kind === 'problem' ? changeProblem : changeTask;
    mutation.mutate(
      { id: item.id, change: { stage: 'act' } },
      {
        onSuccess: () => {
          focusAfterClose.current = { kind, id: item.id, index };
          setClosing(null);
          announceClosed(item.summary);
        },
      },
    );
  }

  const closingMutation = closing?.kind === 'problem' ? changeProblem : changeTask;
  const closedHere =
    meetingId === undefined || !archivedProblems.data || !archivedTasks.data
      ? undefined
      : [...archivedProblems.data, ...archivedTasks.data].filter(
          (item) => item.closed_meeting?.id === meetingId,
        ).length;
  const stageFailure = changeProblem.error ?? changeTask.error;
  const viewer = signedInEmail?.toLowerCase();
  const isMine = (item: ProblemRead | TaskRead) =>
    viewer !== undefined && item.responsible?.email.toLowerCase() === viewer;
  // The Archived view of the meeting shown, as the board's own tab leads there.
  const archive = `/teams/${encodeURIComponent(teamId)}?${new URLSearchParams(
    meetingId ? { meeting: meetingId, view: 'archived' } : { view: 'archived' },
  ).toString()}`;

  function list(kind: ItemKind) {
    const query = kind === 'problem' ? problems : tasks;
    const all: (ProblemRead | TaskRead)[] = query.data ?? [];
    const items = all
      .filter((item) => !mine[kind] || isMine(item))
      .filter((item) => !overdueOnly || item.overdue);
    return (
      <Section
        id={headingIdOf(kind)}
        anchor={anchors[kind]}
        // Where focus goes when a close empties the list.
        focusable
        title={t(kind === 'problem' ? 'items.problemsHeading' : 'items.tasksHeading')}
        // Every active item, filter or not: a team's workload must not look smaller.
        // With the filter on, how many are the viewer's stands beside it, in words.
        count={
          query.data &&
          [
            t(`items.active_${kind}`, { count: query.data.length }),
            mine[kind] ? t('items.mineCount', { count: all.filter(isMine).length }) : null,
          ]
            .filter(Boolean)
            .join(' · ')
        }
        actions={
          <>
            <Chip
              component="button"
              type="button"
              clickable
              size="small"
              variant={mine[kind] ? 'soft' : 'outlined'}
              color={mine[kind] ? 'primary' : 'default'}
              icon={<PersonRoundedIcon aria-hidden />}
              label={t('items.mineToggle')}
              aria-label={t(`items.mineToggle_${kind}`)}
              aria-pressed={mine[kind]}
              onClick={() => setMine((current) => ({ ...current, [kind]: !current[kind] }))}
            />
            {mayChange && (
              <Button
                variant="text"
                size="small"
                startIcon={<AddRoundedIcon />}
                aria-label={t(kind === 'problem' ? 'items.addProblem' : 'items.addTask')}
                onClick={() => open({ kind } as DialogTarget)}
              >
                {t('items.add')}
              </Button>
            )}
          </>
        }
      >
        {namedGone && namedKind === kind && (
          <Alert
            severity="info"
            action={
              <DsLink component={RouterLink} to={archive} state={state}>
                {t('items.notActiveLink')}
              </DsLink>
            }
          >
            {t(kind === 'problem' ? 'items.notActive_problem' : 'items.notActive_task')}
          </Alert>
        )}
        {query.isError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="error"
                variant="outlined"
                size="small"
                onClick={() => void query.refetch()}
              >
                {t('home.retry')}
              </Button>
            }
          >
            {t('items.loadFailed')}
          </Alert>
        ) : query.isPending ? (
          <>
            <span className="visually-hidden" role="status">
              {t('items.loading')}
            </span>
            <Skeleton variant="rounded" height="calc(var(--ds-spacing-14) * 3)" />
          </>
        ) : (
          <Paper>
            <Box sx={{ py: 'var(--ds-spacing-4)' }}>
              {items.length === 0 ? (
                <Typography
                  variant="bodyCompact"
                  sx={{ px: 'var(--ds-spacing-4)', color: 'var(--ds-text-secondary)' }}
                >
                  {overdueOnly
                    ? t('items.noneOverdue')
                    : mine[kind]
                      ? t(kind === 'problem' ? 'items.noProblemsMine' : 'items.noTasksMine')
                      : t(kind === 'problem' ? 'items.noProblems' : 'items.noTasks')}
                </Typography>
              ) : (
                <List
                  dense={!presentation}
                  disablePadding
                  aria-labelledby={headingIdOf(kind)}
                  sx={{ gap: 0 }}
                >
                  {items.map((item) => (
                    <ItemEntry
                      key={item.id}
                      item={item}
                      meetingId={meetingId}
                      hideNames={hideNames}
                      marked={namedKind === kind && namedId === item.id}
                      onOpen={
                        mayChange
                          ? () =>
                              open(
                                kind === 'problem'
                                  ? { kind, item: item as ProblemRead }
                                  : { kind: 'task', item: item as TaskRead },
                              )
                          : undefined
                      }
                      onStage={mayChange ? (stage) => setStage(kind, item, stage) : undefined}
                      busy={busy.has(busyKey(kind, item.id))}
                    />
                  ))}
                </List>
              )}
            </Box>
          </Paper>
        )}
      </Section>
    );
  }

  return (
    <Box
      component="aside"
      aria-label={t('items.listsLabel')}
      sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-4)' }}
    >
      {/* Empty from mount, so the first message is read; polite, as a change is not urgent. */}
      <p className="visually-hidden" aria-live="polite">
        {announcement.text && <span key={announcement.count}>{announcement.text}</span>}
      </p>
      {stageFailure && !closing && !dialog && (
        <Alert severity="error">{describeFailure(t, stageFailure)}</Alert>
      )}
      <Box
        sx={
          presentation
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(560px, 100%), 1fr))',
                alignItems: 'start',
                gap: 'var(--ds-spacing-6)',
              }
            : { display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-4)' }
        }
      >
        {list('problem')}
        {list('task')}
      </Box>
      <Box>
        <DsLink component={RouterLink} to={archive} state={state} iconEnd={<EastRoundedIcon />}>
          {[
            closedHere ? t('items.closedAtMeeting', { count: closedHere }) : null,
            t('items.archiveLink'),
          ]
            .filter(Boolean)
            .join(' · ')}
        </DsLink>
      </Box>
      {dialog && (
        <ItemDialog
          key={opened}
          teamId={teamId}
          target={dialog}
          members={members}
          metrics={metrics}
          problems={problems.data ?? []}
          onClose={closeDialog}
          onRaiseTask={(problem) => open({ kind: 'task', problemId: problem.id })}
        />
      )}
      {closing && (
        <ConfirmCloseDialog
          summary={closing.item.summary}
          pending={closingMutation.isPending}
          error={closingMutation.error ? describeFailure(t, closingMutation.error) : undefined}
          onConfirm={confirmClose}
          onClose={() => setClosing(null)}
        />
      )}
    </Box>
  );
}
