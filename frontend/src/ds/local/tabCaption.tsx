import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

/**
 * A tab's caption: a 20 px icon before the words, as the Figma tab's
 * iconStart. In the label rather than in `icon`, which a tab may also need for
 * a menu's chevron at its end.
 */
export function tabCaption(icon: ReactNode, text: string) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--ds-spacing-2)',
        whiteSpace: 'nowrap',
        '& svg': { width: 'var(--ds-spacing-5)', height: 'var(--ds-spacing-5)' },
      }}
    >
      {icon}
      {text}
    </Box>
  );
}
