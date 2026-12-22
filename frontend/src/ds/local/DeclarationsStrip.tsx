/**
 * `declarationsStrip` (BM-app Figma 120:7780) and the window it opens
 * (121:7643 / 121:7668): the company's mission, vision, values and goals,
 * always in view above the header (a corporate requirement).
 *
 * ds-odstepstwa: O-01 (local component), O-03 (the labels' accent colour).
 *
 * Quiet on purpose: `surface/sunken`, `body/small` in `text/secondary`, the
 * labels in `body/smallStrong` and the declarations accent. The whole strip
 * is one button; the window is a design-system dialog.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ButtonBase from '@mui/material/ButtonBase';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { DsIconButton } from '../../../vendor/psei-ds/adapters/mui/DsIconButton';
import { localized, type Declarations } from '../../api/dashboard';
import { FALLBACK_LANGUAGE, isSupported, type Language } from '../../i18n/languages';

/** The words of the strip and the window, in the active language. */
function useDeclarationTexts(declarations: Declarations | undefined) {
  const { i18n } = useTranslation();
  const language: Language = isSupported(i18n.language) ? i18n.language : FALLBACK_LANGUAGE;
  if (!declarations) return undefined;
  const [goals] = declarations.goals;
  return {
    mission: localized(declarations.mission, language),
    vision: localized(declarations.vision, language),
    values: declarations.values.map((value) => localized(value.name, language)).join(' · '),
    year: goals?.year ?? null,
    goals: (goals?.items ?? []).map((item) => localized(item, language)).join(' · '),
  };
}

const LABEL = 'ds-typography-body-smallStrong';
const TEXT = 'ds-typography-body-small';

/**
 * The strip. Without declarations (still loading, or the summary failed) it
 * keeps its height and shows nothing, so the header never moves.
 */
export function DeclarationsStrip({ declarations }: { declarations: Declarations | undefined }) {
  const { t } = useTranslation();
  const texts = useDeclarationTexts(declarations);
  const [open, setOpen] = useState(false);

  const part = (label: string, text: string) => (
    <Box
      component="span"
      sx={{ display: 'inline-flex', gap: 'var(--ds-spacing-1)', flexShrink: 0 }}
    >
      <span className={LABEL} style={{ color: 'var(--bmapp-declarations-label)' }}>
        {label}
      </span>
      <span className={TEXT} style={{ color: 'var(--ds-text-secondary)' }}>
        {text}
      </span>
    </Box>
  );

  return (
    <>
      <ButtonBase
        data-testid="declarations-strip"
        aria-label={t('strip.label')}
        aria-haspopup="dialog"
        disabled={!texts}
        onClick={() => setOpen(true)}
        sx={{
          width: '100%',
          height: 'var(--ds-spacing-8)',
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'center',
          gap: 'var(--ds-spacing-4)',
          px: 'var(--ds-spacing-8)',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          backgroundColor: 'var(--ds-surface-sunken)',
          borderBottom: 'var(--ds-borderWidth-sm) solid var(--ds-border-subtle)',
          textAlign: 'left',
          '&:hover': {
            backgroundImage:
              'linear-gradient(var(--ds-surface-states-hover), var(--ds-surface-states-hover))',
          },
          '&.Mui-disabled': { opacity: 1 },
        }}
      >
        {texts && (
          <>
            {part(t('strip.mission'), texts.mission)}
            {part(t('strip.vision'), texts.vision)}
            {part(t('strip.values'), texts.values)}
            {texts.year !== null && part(t('strip.goals', { year: texts.year }), texts.goals)}
            <Box component="span" sx={{ flex: 1 }} />
            <InfoRoundedIcon
              aria-hidden
              sx={{
                width: 'var(--ds-spacing-4)',
                height: 'var(--ds-spacing-4)',
                color: 'var(--ds-text-secondary)',
              }}
            />
          </>
        )}
      </ButtonBase>

      {texts && (
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby="declarations-title"
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle
            id="declarations-title"
            sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}
          >
            <Box component="span" sx={{ flex: 1 }}>
              {t('strip.windowTitle')}
            </Box>
            <DsIconButton
              icon={<CloseRoundedIcon />}
              aria-label={t('strip.close')}
              color="dark"
              variant="text"
              size="medium"
              onClick={() => setOpen(false)}
            />
          </DialogTitle>
          <DialogContent>
            <Box component="dl" sx={{ m: 0, display: 'grid', gap: 'var(--ds-spacing-3)' }}>
              {(
                [
                  [t('strip.mission'), texts.mission],
                  [t('strip.vision'), texts.vision],
                  [t('strip.valuesHeading'), texts.values],
                  ...(texts.year !== null
                    ? [[t('strip.goalsHeading', { year: texts.year }), texts.goals]]
                    : []),
                ] as [string, string][]
              ).map(([heading, text]) => (
                <Box key={heading} sx={{ display: 'grid', gap: 'var(--ds-spacing-1)' }}>
                  <Typography
                    component="dt"
                    variant="labelMedium"
                    sx={{ color: 'var(--bmapp-declarations-label)' }}
                  >
                    {heading}
                  </Typography>
                  <Typography
                    component="dd"
                    variant="body1"
                    sx={{ m: 0, color: 'var(--ds-text-primary)' }}
                  >
                    {text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
