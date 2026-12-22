/**
 * `presentationBar` (BM-app Figma 71:3851) with the declarations strip above
 * it: what the presentation mode has in place of the application's header -
 * the team and the meeting presented, the views, and the way out.
 *
 * ds-odstepstwa: O-01. Candidate for psei-ds 0.15.0.
 *
 * The views are centred on the whole bar, not on the room between the two
 * sides, as the top bar's tabs are. On a window too narrow for that they
 * follow the left side, so nothing overlaps.
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { DsIconButton } from '../../../vendor/psei-ds/adapters/mui/DsIconButton';
import type { Declarations } from '../../api/dashboard';
import { DeclarationsStrip } from './DeclarationsStrip';

export function PresentationBar({
  declarations,
  team,
  meeting,
  onPrevious,
  onNext,
  views,
  controls,
  onEnd,
}: {
  declarations: Declarations | undefined;
  team: string;
  /** The day of the meeting presented; none for a team without meetings. */
  meeting: string | null;
  /** Undefined where there is no meeting that way. */
  onPrevious: (() => void) | undefined;
  onNext: (() => void) | undefined;
  views: ReactNode;
  /** The theme and "Hide names". */
  controls: ReactNode;
  onEnd: () => void;
}) {
  const { t } = useTranslation();
  const step = (icon: ReactNode, label: string, go: (() => void) | undefined) => (
    <DsIconButton
      icon={icon}
      color="dark"
      variant="text"
      size="medium"
      aria-label={label}
      disabled={!go}
      onClick={go}
    />
  );
  return (
    <AppBar
      position="sticky"
      color="inherit"
      // Edge to edge: the adapter's paper would round the bar's corners.
      sx={{
        backgroundColor: 'var(--ds-surface-default)',
        border: 'none',
        borderRadius: 0,
        overflowX: 'clip',
      }}
    >
      <DeclarationsStrip declarations={declarations} />
      <Box
        sx={{
          minHeight: 'var(--ds-spacing-16)',
          display: 'grid',
          gridTemplateColumns: 'minmax(max-content, 1fr) auto minmax(max-content, 1fr)',
          alignItems: 'center',
          gap: 'var(--ds-spacing-4)',
          px: 'var(--ds-spacing-8)',
          borderBottom: 'var(--ds-borderWidth-sm) solid var(--ds-border-subtle)',
          color: 'var(--ds-text-primary)',
        }}
      >
        <Box
          role="group"
          aria-label={t('board.navigatorLabel')}
          sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}
        >
          <Typography component="h1" variant="subtitle2">
            {team}
          </Typography>
          {meeting !== null && (
            <>
              <Typography aria-hidden component="span" sx={{ color: 'var(--ds-text-secondary)' }}>
                ·
              </Typography>
              {step(<ChevronLeftRoundedIcon />, t('board.previousMeeting'), onPrevious)}
              <Typography component="span" data-testid="presented-meeting">
                {meeting}
              </Typography>
              {step(<ChevronRightRoundedIcon />, t('board.nextMeeting'), onNext)}
            </>
          )}
        </Box>
        {/* The tabs' own bottom line lies on the bar's border, as one line. */}
        <Box sx={{ alignSelf: 'end', mb: 'calc(-1 * var(--ds-borderWidth-sm))' }}>{views}</Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 'var(--ds-spacing-4)',
          }}
        >
          {controls}
          <Button variant="outlined" size="medium" startIcon={<CloseRoundedIcon />} onClick={onEnd}>
            {t('presentation.end')}
          </Button>
        </Box>
      </Box>
    </AppBar>
  );
}
