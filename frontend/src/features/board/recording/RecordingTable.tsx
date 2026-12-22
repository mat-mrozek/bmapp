/**
 * The recording view's table (Figma: BM-app 64:1955): one row per metric under
 * the board's groups, on a card. A frozen meeting uses the same columns, so
 * recording and reading look alike. On a narrow screen each row stacks as a
 * card and every cell names its column, without a second markup.
 */
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { MeetingBoard } from '../../../api/metrics';
import { groupMetrics } from '../groupMetrics';
import { COLUMNS, RecordingRow, type RecordingMode, type RowState } from './RecordingRow';

const LINE = 'var(--ds-borderWidth-sm) solid var(--ds-border-default)';

const TABLE = {
  width: '100%',
  minWidth: 960,
  borderCollapse: 'collapse',
  tableLayout: 'fixed',
  color: 'var(--ds-text-primary)',
  '& th, & td': {
    padding: 'var(--ds-spacing-3) var(--ds-spacing-2)',
    textAlign: 'left',
    verticalAlign: 'middle',
    fontWeight: 'inherit',
  },
  '& th:first-of-type': { paddingLeft: 'var(--ds-spacing-4)' },
  '& thead th': {
    paddingBlock: 'var(--ds-spacing-2)',
    backgroundColor: 'var(--ds-surface-sunken)',
    color: 'var(--ds-text-secondary)',
    fontSize: 'var(--ds-typographySize-labelMedium)',
    fontWeight: 'var(--ds-fontWeight-medium)',
    lineHeight: 1.3,
  },
  '& tr[data-metric]:not([data-message]), & tr[data-row="message"]': { borderBottom: LINE },
  '& tbody:last-of-type > tr:last-of-type': { borderBottom: 0 },
  '& tr[data-row="group"] th': {
    paddingTop: 'var(--ds-spacing-4)',
    paddingBottom: 'var(--ds-spacing-1)',
  },
  // The row's message is drawn as part of the row above it.
  '& tr[data-message] > *': { paddingBottom: 'var(--ds-spacing-2)' },
  '& tr[data-row="message"] td': {
    padding: '0 var(--ds-spacing-4) var(--ds-spacing-3)',
  },
  '& [data-cell="state"] > svg, & [data-cell="state"] > [role="progressbar"]': {
    display: 'block',
    marginInline: 'auto',
  },
  '@media (max-width: 40rem)': {
    display: 'block',
    minWidth: 0,
    '& tbody, & tr, & th, & td': { display: 'block', width: 'auto' },
    '& thead': {
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
    },
    '& th, & td, & th:first-of-type': { padding: 'var(--ds-spacing-2) var(--ds-spacing-4)' },
    '& td[data-label]::before': {
      content: 'attr(data-label)',
      display: 'block',
      color: 'var(--ds-text-secondary)',
      fontSize: 'var(--ds-typographySize-labelMedium)',
    },
    '& td[data-cell="state"][data-label]::before': { content: 'none' },
    '& [data-cell="state"] > svg, & [data-cell="state"] > [role="progressbar"]': {
      marginInline: 0,
    },
  },
} as const;

export function RecordingTable({
  teamId,
  board,
  listed,
  mode,
  reason,
  hideNames,
  onState,
}: {
  teamId: string;
  board: MeetingBoard;
  /** The metrics the filter leaves. */
  listed: ReadonlySet<string>;
  mode: RecordingMode;
  reason: string;
  hideNames: boolean;
  onState: (metricId: string, state: RowState, recorded?: boolean) => void;
}) {
  const { t } = useTranslation();
  // A hidden metric still takes a value, so it is listed like any other.
  const groups = groupMetrics(board, { hidden: true })
    .map((group) => ({
      ...group,
      entries: group.entries.filter((entry) => listed.has(entry.metric.id)),
    }))
    .filter((group) => group.entries.length > 0);
  // "Derive" stands on the number field's line, which then needs the room.
  const derives = mode !== 'readOnly' && board.metrics.some(({ metric }) => metric.derivation);
  return (
    // The card's corners cut the header row; wide content scrolls inside it.
    <Paper sx={{ overflowX: 'auto' }}>
      <Box component="table" aria-label={t('recording.tableLabel')} sx={TABLE}>
        {/* As drawn at 1440; a wider or narrower window goes to the name and the comment. */}
        <colgroup>
          <col style={{ width: '38.35%' }} />
          <col style={{ width: derives ? 256 : 192 }} />
          <col style={{ width: 192 }} />
          <col />
          <col style={{ width: 47 }} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">{t('recording.metricColumn')}</th>
            <th scope="col">{t('recording.value')}</th>
            <th scope="col">{t('recording.status')}</th>
            <th scope="col">{t('recording.comment')}</th>
            <th scope="col">
              <span className="visually-hidden">{t('recording.stateColumn')}</span>
            </th>
          </tr>
        </thead>
        {/* One body per group under the one header, so the columns line up across groups. */}
        {groups.map(({ key, group, entries }) => (
          <tbody key={key}>
            <tr data-row="group">
              <th colSpan={COLUMNS} scope="rowgroup">
                <Typography component="span" variant="h5">
                  {group?.name ?? t('board.noGroup')}
                </Typography>
              </th>
            </tr>
            {entries.map((entry) => (
              <RecordingRow
                key={entry.metric.id}
                teamId={teamId}
                meetingId={board.meeting.id}
                entry={entry}
                mode={mode}
                reason={reason}
                hideNames={hideNames}
                onState={onState}
              />
            ))}
          </tbody>
        ))}
      </Box>
    </Paper>
  );
}
