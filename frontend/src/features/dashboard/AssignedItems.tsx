/**
 * "Assigned to me": the viewer's active problems and tasks, at most five,
 * each with its stage and a menu to show it on the board or change its stage
 * (decision of 21.12.2026). Figma: frame 115:6997, section "Przypisane do mnie".
 */
import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import EastRoundedIcon from '@mui/icons-material/EastRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import { DsIconButton } from '../../../vendor/psei-ds/adapters/mui/DsIconButton';
import { DsLink } from '../../../vendor/psei-ds/adapters/mui/DsLink';
import type { AssignedItem } from '../../api/dashboard';
import { STAGES, changeProblem, changeTask, type Stage } from '../../api/items';
import { useHere, type OriginState } from '../../components/origin';
import { Section } from '../../ds/local/SectionHeader';
import { PdcaStage } from '../../ds/local/PdcaStage';
import { useDashboardDates } from './dates';
import { planItems } from './plan';
import { DASHBOARD_QUERY_KEY } from './useDashboardSummary';

const itemAddress = (item: AssignedItem) =>
  `/teams/${encodeURIComponent(item.team_id)}#${item.kind}-${encodeURIComponent(item.id)}`;

export function AssignedItems({ items }: { items: AssignedItem[] }) {
  const { t } = useTranslation();
  const here = useHere('dashboard');
  const plan = planItems(items);
  // Said to assistive technology after a stage change; the list itself redraws.
  const [announcement, setAnnouncement] = useState('');

  return (
    <Section
      id="assigned-heading"
      title={t('assigned.heading')}
      count={items.length > 0 ? t('assigned.count', { count: plan.total }) : undefined}
      width={480}
    >
      <Paper>
        <Box
          sx={{
            p: 'var(--ds-spacing-6)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-spacing-4)',
          }}
        >
          {items.length === 0 ? (
            <Typography variant="bodyCompact" sx={{ color: 'var(--ds-text-secondary)' }}>
              {t('assigned.empty')}
            </Typography>
          ) : (
            <List dense disablePadding aria-labelledby="assigned-heading">
              {plan.items.map((item) => (
                <ItemRow
                  key={`${item.kind}-${item.id}`}
                  item={item}
                  here={here}
                  onAnnounce={setAnnouncement}
                />
              ))}
            </List>
          )}
          {plan.allTeamId !== null && (
            <Box>
              <DsLink
                component={RouterLink}
                to={`/teams/${encodeURIComponent(plan.allTeamId)}#problems`}
                state={{ ...here, mine: true }}
                iconEnd={<EastRoundedIcon />}
              >
                {t('assigned.all')}
              </DsLink>
            </Box>
          )}
        </Box>
      </Paper>
      <span className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </span>
    </Section>
  );
}

function ItemRow({
  item,
  here,
  onAnnounce,
}: {
  item: AssignedItem;
  here: OriginState;
  onAnnounce: (text: string) => void;
}) {
  const { t } = useTranslation();
  const dates = useDashboardDates();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [closing, setClosing] = useState(false);

  const change = useMutation({
    mutationFn: async (stage: Stage): Promise<void> => {
      if (item.kind === 'problem') await changeProblem(item.team_id, item.id, { stage });
      else await changeTask(item.team_id, item.id, { stage });
    },
    onSuccess: async (_, stage) => {
      onAnnounce(
        stage === 'act'
          ? t('assigned.closed', { summary: item.summary })
          : t('assigned.stageChanged', { summary: item.summary, stage: t(`pdca.${stage}`) }),
      );
      await queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });

  const choose = (stage: Stage) => {
    setAnchor(null);
    // Closing archives the item for good: asked first, as on the board.
    if (stage === 'act') setClosing(true);
    else change.mutate(stage);
  };

  const meta = [
    t(`assigned.${item.kind}`),
    item.due_on ? t('assigned.due', { date: dates.dayMonth(item.due_on) }) : null,
    item.metric?.name ?? null,
  ]
    .filter(Boolean)
    .join(' · ');
  const Icon = item.kind === 'problem' ? ReportProblemRoundedIcon : TaskAltRoundedIcon;
  const menuId = `item-menu-${item.kind}-${item.id}`;

  return (
    <>
      <ListItem divider className="DsListItem-threeLine" sx={{ gap: 'var(--ds-spacing-2)' }}>
        <ListItemIcon>
          <Icon aria-hidden sx={{ color: 'var(--ds-text-primary)' }} />
        </ListItemIcon>
        <ListItemText
          primary={
            <Box
              component={RouterLink}
              to={itemAddress(item)}
              state={here}
              sx={{
                color: 'inherit',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              {item.summary}
            </Box>
          }
          secondary={
            <>
              {meta}
              {item.overdue && (
                <Box component="span" sx={{ color: 'var(--ds-text-error)', whiteSpace: 'nowrap' }}>
                  {` · ${t('assigned.overdue')}`}
                </Box>
              )}
            </>
          }
        />
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-1)', flexShrink: 0 }}
        >
          <PdcaStage stage={item.stage} />
          <DsIconButton
            icon={<MoreVertRoundedIcon />}
            color="dark"
            variant="text"
            size="small"
            aria-label={t('assigned.menu', { summary: item.summary })}
            aria-haspopup="menu"
            aria-expanded={anchor !== null}
            aria-controls={menuId}
            disabled={change.isPending}
            onClick={(event) => setAnchor(event.currentTarget)}
          />
        </Box>
      </ListItem>

      <Menu
        id={menuId}
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        slotProps={{ list: { dense: true } }}
      >
        <MenuItem onClick={() => void navigate(itemAddress(item), { state: here })}>
          <ListItemIcon>
            <VisibilityRoundedIcon />
          </ListItemIcon>
          <ListItemText>{t('assigned.showOnBoard')}</ListItemText>
        </MenuItem>
        <Divider />
        <ListSubheader>{t('assigned.changeStage')}</ListSubheader>
        {STAGES.filter((stage) => stage !== item.stage).map((stage) => (
          <MenuItem key={stage} data-stage={stage} onClick={() => choose(stage)}>
            <ListItemText>{t(`pdca.${stage}`)}</ListItemText>
          </MenuItem>
        ))}
      </Menu>

      {change.isError && (
        <Alert severity="error" role="alert">
          {t('assigned.saveFailed')}
        </Alert>
      )}

      <Dialog open={closing} onClose={() => setClosing(false)} aria-labelledby={`${menuId}-close`}>
        <DialogTitle id={`${menuId}-close`}>{t('items.confirmCloseHeading')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('items.confirmCloseBody', { summary: item.summary })}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button variant="text" color="dark" size="medium" onClick={() => setClosing(false)}>
            {t('items.confirmBack')}
          </Button>
          <Button
            variant="contained"
            size="medium"
            onClick={() => {
              setClosing(false);
              change.mutate('act');
            }}
          >
            {t('items.confirmClose')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
