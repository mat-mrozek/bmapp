/**
 * How complete a meeting's data is and who still owes some (Figma: BM-app
 * 64:1955, the strip above the table), for the host to chase. Built from the
 * board and the pulse results the page already loads, so it follows a recorded
 * value without a reload. With names hidden it names no one and offers nothing
 * to copy. When nothing is missing it says so instead (67:3674).
 */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import type { MeetingBoard } from '../../../api/metrics';
import type { PulseResults } from '../../../api/pulse';
import { owingAddresses, whoOwes } from './owing';

type Copy = { state: 'idle' } | { state: 'copied'; count: number } | { state: 'failed' };

const SECONDARY = { color: 'var(--ds-text-secondary)' };

export function ReadinessStrip({
  board,
  pulse,
  viewerEmail,
  hideNames,
  coming,
}: {
  board: MeetingBoard;
  pulse: PulseResults | undefined;
  viewerEmail: string | null | undefined;
  hideNames: boolean;
  /** The meeting has not been held yet, so it can still start with its data in. */
  coming: boolean;
}) {
  const { t } = useTranslation();
  const [copy, setCopy] = useState<Copy>({ state: 'idle' });
  const { recorded, total, missing, owing } = board.completeness;
  const unanswered = pulse?.missing_count ?? 0;

  if (missing.length === 0 && pulse !== undefined && unanswered === 0) {
    return (
      <Alert severity="success" icon={<CheckCircleRoundedIcon />}>
        <AlertTitle>{t('readiness.completeTitle')}</AlertTitle>
        {t('readiness.complete', {
          recorded,
          total,
          answered: pulse.answered,
          members: pulse.members,
        })}
        {coming && ` ${t('readiness.mayStart')}`}
      </Alert>
    );
  }

  const people = whoOwes(board, pulse);
  const addresses = owingAddresses(people);
  const list = addresses.join('; ');
  const ownerless = missing.filter((metric) => metric.owner === null).length;
  const pulseWithheld = pulse !== undefined && pulse.missing === null && unanswered > 0;
  const viewer = viewerEmail?.toLowerCase();

  async function copyAddresses() {
    try {
      await navigator.clipboard.writeText(list);
      setCopy({ state: 'copied', count: addresses.length });
    } catch {
      setCopy({ state: 'failed' });
    }
  }

  /** "2 values, Pulse Check". */
  const debt = (values: number, answers: boolean) =>
    [
      values > 0 ? t('readiness.values', { count: values }) : null,
      answers ? t('readiness.pulse') : null,
    ]
      .filter(Boolean)
      .join(', ');

  const entries: { key: string; name: string | null; what: string }[] = hideNames
    ? [
        {
          key: 'counts',
          name: null,
          what: [
            missing.length > 0 ? t('readiness.values', { count: missing.length }) : null,
            unanswered > 0 ? t('readiness.answers', { count: unanswered }) : null,
          ]
            .filter(Boolean)
            .join(', '),
        },
      ]
    : [
        ...people.map((person) => ({
          key: person.email,
          name: person.email === viewer ? t('readiness.you', { name: person.name }) : person.name,
          what: debt(person.values, person.pulse),
        })),
        ...(ownerless > 0
          ? [{ key: 'ownerless', name: t('readiness.ownerless'), what: debt(ownerless, false) }]
          : []),
        ...(pulseWithheld
          ? [{ key: 'pulse', name: null, what: t('readiness.unanswered', { count: unanswered }) }]
          : []),
      ];

  return (
    <Paper component="section" aria-labelledby="readiness-heading">
      <Box
        sx={{
          p: 'var(--ds-spacing-3) var(--ds-spacing-4)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 'var(--ds-spacing-4) var(--ds-spacing-6)',
        }}
      >
        <Box
          sx={{
            width: 200,
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-spacing-2)',
          }}
        >
          <Typography id="recorded-count" variant="subtitle2" component="p">
            {t('recording.completeness', { recorded, total })}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={total === 0 ? 0 : (recorded / total) * 100}
            aria-labelledby="recorded-count"
          />
        </Box>
        <Box
          sx={{
            flex: '1 1 320px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-spacing-1)',
          }}
        >
          <Typography id="readiness-heading" variant="labelMedium" component="h2" sx={SECONDARY}>
            {owing === 0 ? t('readiness.owingNoOne') : t('readiness.owing', { count: owing })}
          </Typography>
          <Box
            component="ul"
            aria-labelledby="readiness-heading"
            sx={{
              listStyle: 'none',
              m: 0,
              p: 0,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--ds-spacing-1) var(--ds-spacing-6)',
            }}
          >
            {entries.map(({ key, name, what }) => (
              <Typography component="li" variant="bodyCompact" key={key} sx={SECONDARY}>
                {name && (
                  <Typography
                    component="span"
                    variant="bodyCompactStrong"
                    sx={{ color: 'var(--ds-text-primary)' }}
                  >
                    {name}
                  </Typography>
                )}
                {name ? ` · ${what}` : what}
              </Typography>
            ))}
          </Box>
          {pulseWithheld && !hideNames && addresses.length > 0 && (
            <Typography variant="caption" component="p" sx={SECONDARY}>
              {t('readiness.ownersOnly')}
            </Typography>
          )}
        </Box>
        {!hideNames && addresses.length > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}>
            <Typography variant="caption" role="status" aria-live="polite" sx={SECONDARY}>
              {copy.state === 'copied'
                ? t('readiness.copied', { count: copy.count })
                : copy.state === 'failed'
                  ? t('readiness.copyFailed')
                  : ''}
            </Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<ContentCopyRoundedIcon />}
              onClick={() => void copyAddresses()}
            >
              {t('readiness.copy')}
            </Button>
          </Box>
        )}
        {copy.state === 'failed' && <AddressField value={list} />}
      </Box>
    </Paper>
  );
}

/** The fallback when the clipboard is refused: the list, selected, to copy by hand. */
function AddressField({ value }: { value: string }) {
  const { t } = useTranslation();
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    field.current?.focus();
    field.current?.select();
  }, []);
  return (
    <TextField
      fullWidth
      size="medium"
      inputRef={field}
      label={t('readiness.addressesLabel')}
      value={value}
      slotProps={{ htmlInput: { readOnly: true } }}
    />
  );
}
