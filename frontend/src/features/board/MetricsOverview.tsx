/**
 * A meeting's metrics: how many have each status, the filter on those that
 * need attention, and the tiles under the board's groups. Drawn on the board
 * (Figma 23:606) and, in larger tiles, in the presentation mode (72:3676).
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import type { BoardMetric, MeetingBoard, MetricDefinition, Status } from '../../api/metrics';
import { MetricCardContent } from '../../ds/local/MetricCardContent';
import { Section } from '../../ds/local/SectionHeader';
import { StatusChip } from '../../ds/local/StatusChip';
import { useFormat } from '../../i18n/format';
import { describeTile } from './describeTile';
import { groupMetrics } from './groupMetrics';
import { MetricName } from './MetricName';
import { Notice } from './Notice';

/** The order the statuses are summed up in: the worst first. */
const STATUSES: readonly Status[] = ['red', 'amber', 'green', 'no_data', 'no_threshold'];

const needsAttention = (entry: BoardMetric) => entry.status === 'red' || entry.status === 'amber';

/** The row above the content: what there is on the left, the filter on the right. */
export function SummaryRow({ children, filter }: { children: ReactNode; filter: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--ds-spacing-2)',
      }}
    >
      <Box
        component="ul"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--ds-spacing-2)',
          listStyle: 'none',
          m: 0,
          p: 0,
        }}
      >
        {children}
      </Box>
      {filter}
    </Box>
  );
}

/** "All · 7 / Needs attention · 3": two views of the same content. */
export function CountedFilter({
  label,
  all,
  some,
  value,
  onChange,
}: {
  label: string;
  all: string;
  some: string;
  value: boolean;
  onChange: (some: boolean) => void;
}) {
  return (
    <ToggleButtonGroup
      size="medium"
      value={value ? 'some' : 'all'}
      aria-label={label}
      onChange={(_, next: 'some' | 'all' | null) => {
        if (next) onChange(next === 'some');
      }}
    >
      <ToggleButton value="all">{all}</ToggleButton>
      <ToggleButton value="some">{some}</ToggleButton>
    </ToggleButtonGroup>
  );
}

export function StatusSummary({
  board,
  attention,
  onAttention,
}: {
  board: MeetingBoard;
  attention: boolean;
  onAttention: (attention: boolean) => void;
}) {
  const { t } = useTranslation();
  const tiles = board.metrics.filter((entry) => !entry.metric.hidden);
  return (
    <SummaryRow
      filter={
        <CountedFilter
          label={t('overview.filterLabel')}
          all={t('overview.all', { count: tiles.length })}
          some={t('overview.attention', { count: tiles.filter(needsAttention).length })}
          value={attention}
          onChange={onAttention}
        />
      }
    >
      {STATUSES.map((status) => {
        const count = tiles.filter((entry) => entry.status === status).length;
        return count === 0 ? null : (
          <li key={status}>
            <StatusChip
              status={status}
              size="medium"
              label={t(`overview.count_${status}`, { count })}
            />
          </li>
        );
      })}
    </SummaryRow>
  );
}

export function MetricTiles({
  board,
  attention,
  hideNames,
  presentation = false,
  onDetail,
}: {
  board: MeetingBoard;
  attention: boolean;
  hideNames: boolean;
  /** Larger tiles, up to four in a row, short groups side by side. */
  presentation?: boolean;
  onDetail: (metric: MetricDefinition) => void;
}) {
  const { t } = useTranslation();
  const groups = groupMetrics(
    attention ? { metrics: board.metrics.filter(needsAttention) } : board,
    { hidden: false },
  );
  if (groups.length === 0) {
    return <Notice>{t(attention ? 'overview.nothingNeedsAttention' : 'board.allHidden')}</Notice>;
  }
  return (
    <Box
      sx={
        presentation
          ? {
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              gap: 'var(--ds-spacing-6)',
              // A quarter of the row, less the gaps of two groups of two (24 + 2 × 16):
              // so four tiles stand in a row whether or not they share a group.
              '--tile': 'max(320px, calc((100cqw - var(--ds-spacing-14)) / 4))',
            }
          : { display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-6)' }
      }
    >
      {groups.map(({ key, group, entries }) => (
        // A box of its own: the section stretches, and in a wrapping row its group must not.
        <Box key={key} sx={{ display: 'flex', maxWidth: '100%' }}>
          <Section id={`group-${key || 'none'}`} title={group?.name ?? t('board.noGroup')}>
            <Box
              component="ul"
              sx={{
                listStyle: 'none',
                m: 0,
                p: 0,
                gap: 'var(--ds-spacing-4)',
                ...(presentation
                  ? { display: 'flex', flexWrap: 'wrap', '& > li': { width: 'var(--tile)' } }
                  : {
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))',
                    }),
              }}
            >
              {entries.map((entry) => (
                <Tile
                  key={entry.metric.id}
                  entry={entry}
                  hideNames={hideNames}
                  presentation={presentation}
                  onDetail={onDetail}
                />
              ))}
            </Box>
          </Section>
        </Box>
      ))}
    </Box>
  );
}

function Tile({
  entry,
  hideNames,
  presentation,
  onDetail,
}: {
  entry: BoardMetric;
  hideNames: boolean;
  presentation: boolean;
  onDetail: (metric: MetricDefinition) => void;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  return (
    <Box component="li" sx={{ display: 'flex' }}>
      <Card data-status={entry.status} sx={{ width: '100%', display: 'flex' }}>
        <CardActionArea aria-haspopup="dialog" onClick={() => onDetail(entry.metric)}>
          <MetricCardContent
            name={<MetricName metric={entry.metric} />}
            status={entry.status}
            byHand={entry.set_by_hand}
            chipSize={presentation ? 'medium' : 'small'}
            points={entry.sparkline}
            {...describeTile(t, format, entry, hideNames)}
          />
        </CardActionArea>
      </Card>
    </Box>
  );
}
