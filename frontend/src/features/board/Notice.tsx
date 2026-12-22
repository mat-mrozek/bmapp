/**
 * What the board says where it has nothing to show: a sentence in a card,
 * with the way on; and a failure with "Try again" (states agreed on
 * 22.12.2026, as on the dashboard).
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export function Notice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <Paper>
      <Box
        sx={{
          p: 'var(--ds-spacing-6)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 'var(--ds-spacing-2)',
        }}
      >
        <Typography variant="bodyCompact" sx={{ color: 'var(--ds-text-secondary)' }}>
          {children}
        </Typography>
        {action}
      </Box>
    </Paper>
  );
}

export function LoadFailure({ children, onRetry }: { children: ReactNode; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <Alert
      severity="error"
      action={
        <Button color="error" variant="outlined" size="small" onClick={onRetry}>
          {t('home.retry')}
        </Button>
      }
    >
      {children}
    </Alert>
  );
}
