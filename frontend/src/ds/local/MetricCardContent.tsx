/**
 * `metricCardContent` (BM-app Figma 8:199): what a metric's tile holds - its
 * name and status, the value, the target, one change and the sparkline. The
 * card around it is the page's, since the whole card is the control.
 *
 * ds-odstepstwa: O-01. Candidate for psei-ds 0.15.0.
 *
 * Spans only: it lies inside a button, which may hold no block content.
 */
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';
import TrendingFlatRoundedIcon from '@mui/icons-material/TrendingFlatRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import type { SparklinePoint, Status } from '../../api/metrics';
import { Sparkline } from './Sparkline';
import { StatusChip } from './StatusChip';

const CHANGE_ICON = {
  up: TrendingUpRoundedIcon,
  down: TrendingDownRoundedIcon,
  flat: TrendingFlatRoundedIcon,
  person: PersonRoundedIcon,
} as const;

export type ChangeIcon = keyof typeof CHANGE_ICON;

export function MetricCardContent({
  name,
  status,
  byHand,
  chipSize = 'small',
  value,
  unit,
  target,
  change,
  changeIcon,
  changeVerdict,
  points,
}: {
  name: ReactNode;
  status: Status;
  byHand: boolean;
  /** Medium in the presentation mode, where it is read from across a room. */
  chipSize?: 'small' | 'medium';
  value: string;
  unit: string;
  target: string | null;
  change: string | null;
  changeIcon: ChangeIcon;
  /** Better or worse, for assistive technology: the arrow has no colour. */
  changeVerdict: string | null;
  points: SparklinePoint[];
}) {
  const Icon = CHANGE_ICON[changeIcon];
  return (
    <Box
      component="span"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-spacing-3)',
        p: 'var(--ds-spacing-4)',
        height: '100%',
      }}
    >
      <Box
        component="span"
        sx={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--ds-spacing-2)' }}
      >
        <Typography
          component="span"
          variant="subtitle2"
          sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere', color: 'var(--ds-text-primary)' }}
        >
          {name}
        </Typography>
        <StatusChip status={status} byHand={byHand} size={chipSize} />
      </Box>

      <Box
        component="span"
        sx={{ display: 'flex', alignItems: 'baseline', gap: 'var(--ds-spacing-1)' }}
      >
        <Typography component="span" variant="display" sx={{ color: 'var(--ds-text-primary)' }}>
          {value}
        </Typography>
        {unit && (
          <Typography
            component="span"
            variant="bodyLarge"
            sx={{ color: 'var(--ds-text-secondary)' }}
          >
            {unit}
          </Typography>
        )}
      </Box>

      <Box
        component="span"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-spacing-1)',
          color: 'var(--ds-text-secondary)',
        }}
      >
        {target && (
          <Typography component="span" variant="caption">
            {target}
          </Typography>
        )}
        {change && (
          <Typography
            component="span"
            variant="caption"
            data-change={changeIcon}
            sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-1)' }}
          >
            <Icon
              aria-hidden
              sx={{ width: 'var(--ds-spacing-4)', height: 'var(--ds-spacing-4)' }}
            />
            <span>
              {change}
              {changeVerdict && <span className="visually-hidden">{`, ${changeVerdict}`}</span>}
            </span>
          </Typography>
        )}
      </Box>

      {/* At the bottom, so the lines of a row's tiles stand level. */}
      <Box component="span" sx={{ mt: 'auto' }}>
        <Sparkline points={points} faded={status === 'no_data'} />
      </Box>
    </Box>
  );
}
