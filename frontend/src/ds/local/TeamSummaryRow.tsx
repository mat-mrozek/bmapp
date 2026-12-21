/**
 * `teamSummaryRow` (BM-app Figma 118:7527): a team on the dashboard, its
 * problems and tasks counted, the whole row leading to the team's board and
 * the closed figure to its archive.
 *
 * ds-odstepstwa: O-01.
 *
 * The row is one link stretched over it (its `::after`), so a click anywhere
 * opens the board while the closed figure stays a link of its own above it.
 * The hover layer reaches 12 / 8 px past the content, `radius/surface`, as
 * drawn.
 */
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import EastRoundedIcon from '@mui/icons-material/EastRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import { DsLink } from '../../../vendor/psei-ds/adapters/mui/DsLink';
import type { OriginState } from '../../components/origin';

const OUTSET = 'calc(-1 * var(--ds-spacing-2)) calc(-1 * var(--ds-spacing-3))';

function Stat({ value, children }: { value: number; children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h2" component="span" sx={{ color: 'var(--ds-text-primary)' }}>
        {value}
      </Typography>
      {children}
    </Box>
  );
}

export function TeamSummaryRow({
  team,
  meta,
  stats,
  activeValue,
  activeLabel,
  overdueValue,
  overdueLabel,
  closedValue,
  closedLabel,
  closedAriaLabel,
  to,
  closedTo,
  state,
}: {
  team: string;
  meta: string;
  stats: string;
  activeValue: number;
  activeLabel: string;
  overdueValue: number;
  overdueLabel: string;
  closedValue: number;
  closedLabel: string;
  closedAriaLabel: string;
  to: string;
  closedTo: string;
  state: OriginState;
}) {
  const caption = (text: string) => (
    <Typography variant="caption" component="span" sx={{ color: 'var(--ds-text-secondary)' }}>
      {text}
    </Typography>
  );

  return (
    <Box
      data-testid="team-summary-row"
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--ds-spacing-6)',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: OUTSET,
          borderRadius: 'var(--ds-radius-surface)',
          backgroundColor: 'var(--ds-surface-states-transparent)',
          pointerEvents: 'none',
        },
        '&:hover::before': { backgroundColor: 'var(--ds-surface-states-hover)' },
      }}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--ds-spacing-3)',
        }}
      >
        <GroupsRoundedIcon aria-hidden sx={{ color: 'var(--ds-text-secondary)' }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Box
            component={RouterLink}
            to={to}
            state={state}
            className="ds-typography-ui-labelLargeStrong"
            sx={{
              color: 'var(--ds-text-primary)',
              textDecoration: 'none',
              // The link covers the whole row.
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: OUTSET,
                borderRadius: 'var(--ds-radius-surface)',
              },
            }}
          >
            {team}
          </Box>
          {caption(meta)}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-1)' }}>
        <Typography
          variant="labelMedium"
          component="span"
          sx={{ color: 'var(--ds-text-secondary)' }}
        >
          {stats}
        </Typography>
        <Box sx={{ display: 'flex', gap: 'var(--ds-spacing-6)' }}>
          <Stat value={activeValue}>{caption(activeLabel)}</Stat>
          <Stat value={overdueValue}>{caption(overdueLabel)}</Stat>
          <Stat value={closedValue}>
            <DsLink
              component={RouterLink}
              to={closedTo}
              state={state}
              iconEnd={<EastRoundedIcon />}
              aria-label={closedAriaLabel}
              // Above the row's stretched link, so it is a link of its own.
              sx={{ position: 'relative', zIndex: 1 }}
            >
              {closedLabel}
            </DsLink>
          </Stat>
        </Box>
      </Box>

      <ChevronRightRoundedIcon aria-hidden sx={{ color: 'var(--ds-text-secondary)' }} />
    </Box>
  );
}
