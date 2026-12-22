/**
 * A section of a page: its title over its card, with an optional count or
 * actions on the right (the pattern "tytuł sekcji nad kartą", 17.12.2026).
 *
 * ds-odstepstwa: O-07. The design system has no section header yet; candidate
 * for psei-ds 0.15.0. Numbers from docs/interfejs.md: title `headings/h4`,
 * count `ui/caption` in `text/secondary`, 8 px from the title to the card.
 */
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function Section({
  id,
  title,
  count,
  actions,
  children,
  width,
  focusable = false,
  anchor,
}: {
  /** The heading's id; the section is labelled by it. */
  id: string;
  title: string;
  /** A short figure beside the title, such as "2 pozycje". */
  count?: ReactNode;
  /** Controls on the right. The count then stands beside the title. */
  actions?: ReactNode;
  children: ReactNode;
  /** The heading takes focus from code, when what was focused in the section is gone. */
  focusable?: boolean;
  /** The section's own id, for an address that names it. */
  anchor?: string;
  /** A fixed width, for a side column; otherwise the section fills its row. */
  width?: number;
}) {
  return (
    <Box
      component="section"
      id={anchor}
      aria-labelledby={id}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-spacing-2)',
        minWidth: 0,
        ...(width ? { width, flexShrink: 0 } : { flex: 1 }),
        // An address that names the section scrolls it clear of the sticky bars.
        ...(anchor && { scrollMarginTop: 'calc(var(--ds-spacing-16) * 2)' }),
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: actions ? 'center' : 'baseline',
          gap: 'var(--ds-spacing-2)',
        }}
      >
        <Typography
          id={id}
          variant="h4"
          component="h2"
          tabIndex={focusable ? -1 : undefined}
          sx={{ flex: actions ? undefined : 1, color: 'var(--ds-text-primary)' }}
        >
          {title}
        </Typography>
        {count !== undefined && (
          <Typography variant="caption" sx={{ color: 'var(--ds-text-secondary)' }}>
            {count}
          </Typography>
        )}
        {actions && (
          <>
            <Box sx={{ flex: 1 }} />
            {actions}
          </>
        )}
      </Box>
      {children}
    </Box>
  );
}
