import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded';
import type { MeetingBoard } from '../../api/metrics';
import type { PulseResults } from '../../api/pulse';
import { Disclosure } from '../../ds/local/Disclosure';
import { MetricName } from './MetricName';

/** The address fragment that opens the board with the panel in view. */
export const READINESS_ANCHOR = 'readiness';

/**
 * The addresses of the people owing data that the viewer may see: the
 * missing metrics' owners and, when the server names them, the members who
 * have not answered. Each once, lower-cased, in email order. For a member this
 * is the same set the server counts as `completeness.owing` (design D1).
 */
export function owingAddresses(board: MeetingBoard, pulse: PulseResults | undefined): string[] {
  const emails = new Set<string>();
  for (const metric of board.completeness.missing) {
    if (metric.owner) emails.add(metric.owner.email.toLowerCase());
  }
  for (const member of pulse?.missing ?? []) emails.add(member.email.toLowerCase());
  return [...emails].sort();
}

/** Whether a meeting gets the panel: it still takes values and has not passed. */
export function showsReadiness(board: MeetingBoard, today: string): boolean {
  return board.editable && board.meeting.date >= today;
}

type Copy = { state: 'idle' } | { state: 'copied'; count: number } | { state: 'failed' };

const SECONDARY = { color: 'var(--ds-text-secondary)' };
const LIST = {
  listStyle: 'none',
  m: 0,
  p: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-spacing-1)',
} as const;

/**
 * What is still missing for a coming meeting and who owes it, for the host to
 * chase: one line saying how many people owe data, opened to say what and who.
 * Built from the board and the pulse results the page already loads, so it
 * follows a recorded value without a reload. With names hidden it names no one
 * and offers nothing to copy. Collapsed unless the board was reached through
 * its fragment, as "Check readiness" does; after that only the viewer opens or
 * closes it, and the choice is not remembered.
 */
export function ReadinessPanel({
  board,
  pulse,
  hideNames,
}: {
  board: MeetingBoard;
  pulse: PulseResults | undefined;
  hideNames: boolean;
}) {
  const { t } = useTranslation();
  const { hash } = useLocation();
  const panel = useRef<HTMLDivElement>(null);
  const scrolledTo = useRef<string | null>(null);
  const [copy, setCopy] = useState<Copy>({ state: 'idle' });
  const named = hash.slice(1);
  const [open, setOpen] = useState(named === READINESS_ANCHOR);

  // Once per fragment, as ItemLists does, so a refetch does not pull the reader back.
  useEffect(() => {
    if (named !== READINESS_ANCHOR) {
      scrolledTo.current = null;
      return;
    }
    if (scrolledTo.current === named) return;
    scrolledTo.current = named;
    setOpen(true);
    panel.current?.scrollIntoView({ block: 'start' });
  }, [named]);

  const { missing, owing } = board.completeness;
  const missingCount = pulse?.missing_count ?? 0;
  const complete = missing.length === 0 && pulse !== undefined && missingCount === 0;
  const addresses = owingAddresses(board, pulse);
  const namesWithheld = pulse !== undefined && pulse.missing === null;
  const list = addresses.join('; ');

  async function copyAddresses() {
    try {
      await navigator.clipboard.writeText(list);
      setCopy({ state: 'copied', count: addresses.length });
    } catch {
      setCopy({ state: 'failed' });
    }
  }

  if (complete) {
    // Nothing to open: the line says it all.
    return (
      <Typography
        ref={panel}
        id={READINESS_ANCHOR}
        component="p"
        variant="bodyCompact"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--ds-spacing-2)',
          color: 'var(--ds-text-primary)',
        }}
      >
        <CheckCircleRoundedIcon
          aria-hidden
          fontSize="small"
          sx={{ color: 'var(--ds-success-main)' }}
        />
        {t('readiness.complete')}
      </Typography>
    );
  }

  return (
    <Disclosure
      ref={panel}
      id={READINESS_ANCHOR}
      icon={<PendingActionsRoundedIcon aria-hidden fontSize="small" sx={SECONDARY} />}
      summary={owing === 0 ? t('readiness.owingNoOne') : t('readiness.owing', { count: owing })}
      open={open}
      onToggle={setOpen}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-spacing-6)' }}>
        <Column id="readiness-metrics" heading={t('readiness.metricsHeading')}>
          {missing.length === 0 ? (
            <Typography variant="bodyCompact" sx={SECONDARY}>
              {t('readiness.allRecorded')}
            </Typography>
          ) : (
            <Box component="ul" sx={LIST}>
              {missing.map((metric) => (
                <Typography component="li" variant="bodyCompact" key={metric.metric_id}>
                  <MetricName metric={metric} />
                  {!hideNames && (
                    <Box component="span" sx={SECONDARY}>
                      {` – ${metric.owner?.display_name ?? t('readiness.noOwner')}`}
                    </Box>
                  )}
                </Typography>
              ))}
            </Box>
          )}
        </Column>
        <Column id="readiness-pulse" heading={t('readiness.pulseHeading')}>
          {pulse === undefined || missingCount === 0 ? (
            <Typography variant="bodyCompact" sx={SECONDARY}>
              {t(pulse === undefined ? 'readiness.pulseLoading' : 'readiness.allAnswered')}
            </Typography>
          ) : hideNames || pulse.missing === null ? (
            <Typography variant="bodyCompact">
              {t('readiness.unanswered', { count: missingCount })}
            </Typography>
          ) : (
            <Box component="ul" sx={LIST}>
              {pulse.missing.map((member) => (
                <Typography component="li" variant="bodyCompact" key={member.employee_id}>
                  {member.display_name}
                </Typography>
              ))}
            </Box>
          )}
        </Column>
      </Box>
      {!hideNames && (
        <Box
          sx={{
            mt: 'var(--ds-spacing-4)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 'var(--ds-spacing-2)',
          }}
        >
          {addresses.length > 0 && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<ContentCopyRoundedIcon />}
              onClick={() => void copyAddresses()}
            >
              {t('readiness.copy')}
            </Button>
          )}
          {namesWithheld && (
            <Typography variant="caption" sx={SECONDARY}>
              {t('readiness.ownersOnly')}
            </Typography>
          )}
          <Typography variant="caption" role="status" aria-live="polite" sx={SECONDARY}>
            {copy.state === 'copied'
              ? t('readiness.copied', { count: copy.count })
              : copy.state === 'failed'
                ? t('readiness.copyFailed')
                : ''}
          </Typography>
          {copy.state === 'failed' && <AddressField value={list} />}
        </Box>
      )}
    </Disclosure>
  );
}

function Column({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{
        flex: '1 1 280px',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-spacing-2)',
      }}
    >
      <Typography id={id} component="h3" variant="labelMedium" sx={SECONDARY}>
        {heading}
      </Typography>
      {children}
    </Box>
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
