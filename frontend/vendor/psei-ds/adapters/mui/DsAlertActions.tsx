/**
 * PSEI Design System – rząd przycisków alertu (alert actions=oneButton / twoButtons).
 * W Figmie rząd ma pełną szerokość alertu pod ikoną, treścią i zamknięciem; MUI wkłada dzieci Alert do kolumny treści,
 * więc ten komponent wysuwa rząd na szerokość alertu. Przyciski: outlined, size medium, style = severity (w filled: inverse).
 *   <Alert severity="error" variant="filled" onClose={…}>
 *     <AlertTitle>…</AlertTitle>…
 *     <DsAlertActions withClose><Button variant="outlined" color="inverse" size="medium">Zadzwoń</Button></DsAlertActions>
 *   </Alert>
 */
import Box from '@mui/material/Box';
import type { ReactNode } from 'react';

export function DsAlertActions({ children, withClose = false }: { children: ReactNode; withClose?: boolean }) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 'var(--ds-spacing-2)',
        mt: 'var(--ds-spacing-3)',
        // wysunięcie pod ikonę (24 + odstęp) i pod przycisk zamknięcia (32 + odstęp)
        ml: 'calc(-1 * (24px + var(--ds-spacing-3)))',
        mr: withClose ? 'calc(-1 * (var(--ds-size-control-small) + var(--ds-spacing-3)))' : 0,
        '& > *': { flex: 1 },
      }}
    >
      {children}
    </Box>
  );
}
