/**
 * A short table to read, not to work in: a sunken header row and a line under
 * each row, as the answers in the presentation mode are drawn (BM-app Figma
 * 74:4502).
 *
 * ds-odstepstwa: O-11. The design system's table is AG Grid, for data that is
 * sorted and filtered; a dozen rows read once need none of it.
 */
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

export interface Column {
  header: string;
  /** Figures stand to the right. */
  align?: 'right';
  width?: string;
}

export interface Row {
  key: string;
  /** One per column; the first is the row's header. */
  cells: ReactNode[];
}

export function DataTable({
  label,
  labelledBy,
  columns,
  rows,
  size = 'small',
}: {
  label?: string;
  labelledBy?: string;
  columns: Column[];
  rows: Row[];
  /** Medium in the presentation mode, where it is read from across a room. */
  size?: 'small' | 'medium';
}) {
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box
        component="table"
        aria-label={label}
        aria-labelledby={labelledBy}
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: `var(--ds-typographySize-${size === 'medium' ? 'bodyMedium' : 'bodyCompact'})`,
          lineHeight: 1.4,
          color: 'var(--ds-text-primary)',
          '& th, & td': {
            padding: 'var(--ds-spacing-2)',
            textAlign: 'left',
            verticalAlign: 'top',
            fontWeight: 'var(--ds-fontWeight-regular)',
          },
          '& thead th': {
            backgroundColor: 'var(--ds-surface-sunken)',
            color: 'var(--ds-text-secondary)',
            fontSize: 'var(--ds-typographySize-labelMedium)',
            fontWeight: 'var(--ds-fontWeight-medium)',
            whiteSpace: 'nowrap',
          },
          '& tbody tr': {
            borderBottom: 'var(--ds-borderWidth-sm) solid var(--ds-border-subtle)',
          },
          '& [data-align="right"]': { textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
        }}
      >
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                data-align={column.align}
                style={column.width ? { width: column.width } : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              {row.cells.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" data-align={columns[index]?.align}>
                    {cell}
                  </th>
                ) : (
                  <td key={index} data-align={columns[index]?.align}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}
