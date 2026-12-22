/**
 * One line that opens what is under it, on a paper of its own.
 *
 * ds-odstepstwa: O-10. The design system has no accordion (DS Gaps:
 * "accordion"); this is MUI's with the design system's type and spacing.
 */
import type { ReactNode, Ref } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';

export function Disclosure({
  id,
  icon,
  summary,
  open,
  onToggle,
  children,
  ref,
}: {
  id: string;
  icon?: ReactNode;
  summary: ReactNode;
  open: boolean;
  onToggle: (open: boolean) => void;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <Accordion
      ref={ref}
      id={id}
      disableGutters
      square
      elevation={0}
      expanded={open}
      onChange={(_, next) => onToggle(next)}
      slotProps={{ heading: { component: 'h2' }, transition: { unmountOnExit: true } }}
      sx={{
        borderRadius: 'var(--ds-radius-card)',
        '&::before': { display: 'none' },
        // An address that names it scrolls it clear of the sticky bars.
        scrollMarginTop: 'calc(var(--ds-spacing-16) * 2)',
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreRoundedIcon />}
        aria-controls={`${id}-content`}
        id={`${id}-summary`}
        sx={{
          px: 'var(--ds-spacing-4)',
          minHeight: 'var(--ds-size-control-mediumRaised)',
          '& .MuiAccordionSummary-content': { m: 0 },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}>
          {icon}
          <Typography component="span" variant="bodyCompactStrong">
            {summary}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 'var(--ds-spacing-4)', pt: 0, pb: 'var(--ds-spacing-4)' }}>
        {children}
      </AccordionDetails>
    </Accordion>
  );
}
