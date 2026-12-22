import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import { DsIconButton } from '../../../../vendor/psei-ds/adapters/mui/DsIconButton';
import { STAGES, type ProblemRead, type Stage, type TaskRead } from '../../../api/items';
import { PdcaStage } from '../../../ds/local/PdcaStage';
import { useShortDates } from '../../../i18n/shortDates';

/**
 * One active problem or task (Figma 23:606, listItem twoLine): its summary with
 * the marks beside it, a line of who, when and about what, its stage and a menu.
 *
 * Given `onOpen` the row opens the item for changing, and given `onStage` the
 * menu changes its stage; a viewer who may do neither reads the same row
 * without controls. The stage itself is never a control: a click on it used to
 * move it on by accident.
 */
export function ItemEntry({
  item,
  meetingId,
  onOpen,
  onStage,
  busy = false,
  hideNames = false,
  marked = false,
}: {
  item: ProblemRead | TaskRead;
  /** The meeting the board shows: an item raised at it is new. */
  meetingId: string | undefined;
  onOpen?: () => void;
  onStage?: (stage: Stage) => void;
  /** Its stage is saving: the menu does not open. */
  busy?: boolean;
  /** Names hidden for screen sharing: the responsible member is left out. */
  hideNames?: boolean;
  /** The entry the address names: marked in words as well as by its background. */
  marked?: boolean;
}) {
  const { t } = useTranslation();
  const dates = useShortDates();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const isNew = meetingId !== undefined && item.raised_meeting?.id === meetingId;
  const problem = 'problem' in item ? item.problem : null;
  // Only a task carries the problem it came from.
  const kind = 'problem' in item ? 'task' : 'problem';
  const menuId = `${kind}-menu-${item.id}`;
  const about = [
    hideNames ? null : (item.responsible?.display_name ?? t('items.noResponsible')),
    item.due_on === null
      ? t('items.noDueDateShort')
      : t('items.dueShort', { date: dates.dayMonth(item.due_on) }),
    problem ? t('items.fromProblemShort', { summary: problem.summary }) : null,
    item.metric?.name ?? null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      {/* The id is the item's own address on the board (`#task-<id>`). With no
          summary button to take focus, a marked entry takes it itself. */}
      <ListItem
        divider
        id={`${kind}-${item.id}`}
        aria-current={marked ? 'true' : undefined}
        tabIndex={marked && !onOpen ? -1 : undefined}
        sx={{
          ...(marked && { backgroundColor: 'var(--ds-primary-opacity-12)' }),
          ...(onOpen && { '&:hover': { backgroundColor: 'var(--ds-surface-states-hover)' } }),
        }}
      >
        <ListItemText
          slotProps={{
            primary: {
              component: 'div',
              // The marks go under a summary they would squeeze into a sliver.
              sx: {
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                gap: '0 var(--ds-spacing-2)',
              },
            },
            secondary: { noWrap: true, title: about },
          }}
          primary={
            <>
              {marked && <span className="visually-hidden">{t('items.askedFor')} </span>}
              {onOpen ? (
                <Box
                  component="button"
                  type="button"
                  aria-haspopup="dialog"
                  onClick={onOpen}
                  sx={{
                    flex: '1 1 140px',
                    p: 0,
                    border: 0,
                    background: 'none',
                    font: 'inherit',
                    letterSpacing: 'inherit',
                    color: 'inherit',
                    textAlign: 'left',
                    cursor: 'pointer',
                    // The whole row opens the item; the menu lies above this.
                    '&::after': { content: '""', position: 'absolute', inset: 0 },
                  }}
                >
                  {item.summary}
                </Box>
              ) : (
                <Box component="span" sx={{ flex: '1 1 140px' }}>
                  {item.summary}
                </Box>
              )}
              {isNew && (
                <Chip
                  variant="soft"
                  color="info"
                  size="small"
                  label={t('items.new')}
                  title={t('items.newLabel')}
                />
              )}
              {item.overdue && (
                <Chip
                  variant="soft"
                  color="error"
                  size="small"
                  icon={<HistoryRoundedIcon aria-hidden />}
                  label={t('items.overdue')}
                />
              )}
            </>
          }
          secondary={about}
        />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--ds-spacing-1)',
            flexShrink: 0,
            position: 'relative',
          }}
        >
          <PdcaStage stage={item.stage} />
          {onStage && (
            <DsIconButton
              icon={<MoreVertRoundedIcon />}
              color="dark"
              variant="text"
              size="small"
              aria-label={t('items.menu', { summary: item.summary })}
              aria-haspopup="menu"
              aria-expanded={anchor !== null}
              aria-controls={menuId}
              // Never `disabled` while saving: a disabled button drops the focus.
              aria-disabled={busy || undefined}
              aria-busy={busy || undefined}
              data-item-id={item.id}
              onClick={(event) => {
                if (!busy) setAnchor(event.currentTarget);
              }}
            />
          )}
        </Box>
      </ListItem>
      {onStage && (
        <Menu
          id={menuId}
          anchorEl={anchor}
          open={anchor !== null}
          onClose={() => setAnchor(null)}
          slotProps={{ list: { dense: true } }}
        >
          {onOpen && (
            <MenuItem
              onClick={() => {
                setAnchor(null);
                onOpen();
              }}
            >
              <ListItemIcon>
                <EditRoundedIcon />
              </ListItemIcon>
              <ListItemText>{t('items.edit')}</ListItemText>
            </MenuItem>
          )}
          {onOpen && <Divider />}
          <ListSubheader>{t('items.changeStage')}</ListSubheader>
          {STAGES.filter((stage) => stage !== item.stage).map((stage) => (
            <MenuItem
              key={stage}
              data-stage={stage}
              onClick={() => {
                setAnchor(null);
                onStage(stage);
              }}
            >
              <ListItemText>{t(`pdca.${stage}`)}</ListItemText>
            </MenuItem>
          ))}
        </Menu>
      )}
    </>
  );
}
