/**
 * One metric's row in the recording view: its value, its status, its comment
 * and whether they were saved (`recordingRow`, BM-app Figma 61:3460, kinds
 * number, rag and readOnly). A row saves itself when a field loses focus or a
 * status is chosen; there is no submit.
 *
 * ds-odstepstwa: O-01, O-05, O-06.
 */
import { useRef, useState, type ReactNode } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import AutoModeRoundedIcon from '@mui/icons-material/AutoModeRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import {
  COLOURS,
  meaningOf,
  type BoardMetric,
  type Colour,
  type DerivedValue,
  type MetricValueWrite,
} from '../../../api/metrics';
import { metricLabel } from '../../../api/metricLabel';
import { CellField } from '../../../ds/local/CellField';
import { STATUS_ICON, StatusChip } from '../../../ds/local/StatusChip';
import { StatusMenuChip } from '../../../ds/local/StatusMenuChip';
import { STATUS_ROLE } from '../../../ds/local/statusLook';
import { describeFailure } from '../../../i18n/apiErrors';
import { useFormat } from '../../../i18n/format';
import { notDerivedMessage } from '../derivationMessages';
import { MetricName } from '../MetricName';
import { useDeriveValue, useRecordValue } from '../useBoard';
import { describeRow } from './describeRow';

/**
 * - `edit`: at a meeting that takes values, by someone on the team.
 * - `correct`: a frozen meeting, by an administrator; every save carries a reason.
 * - `readOnly`: everyone else, who sees the values and no fields.
 */
export type RecordingMode = 'edit' | 'correct' | 'readOnly';

/** Metric, value, status, comment and the row's state: what a full-width row spans. */
export const COLUMNS = 5;

/**
 * - `notDerived`: "Derive" was refused, and the field was left as it was.
 * - `commentNeeded`: a colour that needs a comment has none, and was not sent.
 */
export type RowState =
  'idle' | 'saving' | 'saved' | 'notANumber' | 'commentNeeded' | 'failed' | 'notDerived';

type Format = ReturnType<typeof useFormat>;

/** The numbers a derived value was worked out from, in one line. */
function derivedNote(t: TFunction, format: Format, derived: DerivedValue): string {
  if (derived.kind === 'delta') {
    const [source] = derived.sources;
    return t('recording.derivedNote_delta', {
      value: format.exactDecimal(source?.value ?? derived.value),
      date: source ? format.meetingDate(source.date) : '',
      previous: source?.previous ? format.exactDecimal(source.previous.value) : '',
      previousDate: source?.previous ? format.meetingDate(source.previous.date) : '',
    });
  }
  // A weighted mean names each number with the weight it was given.
  const weighted = derived.kind === 'weighted_mean';
  return t(`recording.derivedNote_${derived.kind}`, {
    n: derived.sources.length,
    values: derived.sources
      .map((source) => {
        const value = format.exactDecimal(source.value);
        return weighted && source.weight != null
          ? t('recording.weightedValue', { value, weight: format.exactDecimal(source.weight) })
          : value;
      })
      .join(' · '),
  });
}

/** After a project or a product, a fact goes on in lower case: "… · no threshold". */
function goesOn(fact: string): string {
  return /^\p{Lu}\p{Ll}/u.test(fact) ? fact.charAt(0).toLowerCase() + fact.slice(1) : fact;
}

/** The colour of a status, as an icon beside its word. */
function StatusIcon({ status }: { status: Colour }) {
  const Icon = STATUS_ICON[status];
  return <Icon aria-hidden fontSize="small" color={STATUS_ROLE[status]} />;
}

export function RecordingRow({
  teamId,
  meetingId,
  entry,
  mode,
  reason,
  hideNames,
  onState,
}: {
  teamId: string;
  meetingId: string;
  entry: BoardMetric;
  mode: RecordingMode;
  /** The correction's reason. Without one a frozen meeting's fields stay shut. */
  reason: string;
  hideNames: boolean;
  /** What the row is doing, for "Done"; `recorded` when a save left it with a value. */
  onState: (metricId: string, state: RowState, recorded?: boolean) => void;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const record = useRecordValue(teamId, meetingId);
  const derive = useDeriveValue(teamId, meetingId);
  const { metric } = entry;
  const rag = metric.value_domain === 'rag';
  const [note, setNote] = useState<string | null>(null);
  const [corrected, setCorrected] = useState<string | null>(null);
  // Seeded once: what the member is typing is never overwritten by a refetch.
  const [value, setValue] = useState(() => format.editableDecimal(entry.value));
  const [comment, setComment] = useState(entry.comment ?? '');
  // A RAG metric's value, or the colour set by hand over a number.
  const [colour, setColour] = useState<Colour | ''>((rag ? entry.rag : entry.manual_status) ?? '');
  const [state, setRowState] = useState<RowState>('idle');
  // A RAG status waits for its comment quietly until the comment was passed by.
  const [passedBy, setPassedBy] = useState(false);
  const locked = mode === 'correct' && !reason.trim();
  const id = (field: string) => `value-${metric.id}-${field}`;
  const needsComment = (chosen: Colour | '') =>
    rag ? chosen === 'amber' || chosen === 'red' : chosen !== '';
  const lacksComment = needsComment(colour) && !comment.trim();

  // Read by a save that finishes later, whose closure is from an earlier render.
  const latest = useRef<RowState>('idle');

  function setState(next: RowState, recorded?: boolean) {
    latest.current = next;
    setRowState(next);
    onState(metric.id, next, recorded);
  }

  /** `next` holds what was just chosen or filled in and is not rendered yet. */
  function save(next: { value?: string; colour?: Colour | '' } = {}) {
    const text = next.value ?? value;
    const chosen = next.colour ?? colour;
    // The API refuses it, and the member is most likely on the way to the comment.
    if (needsComment(chosen) && !comment.trim()) {
      setState('commentNeeded');
      return;
    }
    const number = text.trim() === '' ? null : format.parseDecimal(text);
    if (number === null && text.trim() !== '') {
      setState('notANumber');
      return;
    }
    const write: MetricValueWrite = {
      value: number,
      manual_status: rag ? null : chosen || null,
      ...(rag ? { rag: chosen || null } : {}),
      comment: comment.trim() || null,
      ...(mode === 'correct' ? { reason: reason.trim() } : {}),
    };
    const unchanged =
      write.value === entry.value &&
      write.manual_status === entry.manual_status &&
      (write.rag ?? null) === entry.rag &&
      write.comment === entry.comment;
    if (unchanged) {
      if (state === 'commentNeeded' || state === 'notANumber') setState('idle');
      return;
    }
    const show = (read: { value: string | null; rag?: Colour | null }) =>
      read.rag ? t(`status.${read.rag}`) : format.metricValue(read.value, metric.decimals, '');
    const [old, now] = [show(entry), show(write)];
    setState('saving');
    record.mutate(
      { metricId: metric.id, write },
      {
        onSuccess: () => {
          if (mode === 'correct') {
            setCorrected(
              old === now
                ? t('recording.correctedOther')
                : t('recording.corrected', { old, new: now }),
            );
          }
          settle('saved', write.value !== null || write.rag != null);
        },
        onError: () => settle('failed'),
      },
    );
  }

  // An earlier save may finish while a later choice waits for its comment:
  // "Saved" beside a red that was not sent would be wrong.
  function settle(next: RowState, recorded?: boolean) {
    if (latest.current === 'saving') setState(next, recorded);
  }

  function choose(chosen: Colour | '') {
    setColour(chosen);
    setPassedBy(false);
    save({ colour: chosen });
  }

  /**
   * Fill the field with the derived number and save it as if typed: a number
   * derived but never saved would be the worst outcome. A refusal leaves the
   * field as it was.
   */
  function handleDerive() {
    derive.mutate(metric.id, {
      onSuccess: (derived) => {
        const text = format.editableDecimal(derived.value);
        setValue(text);
        setNote(derivedNote(t, format, derived));
        save({ value: text });
      },
      onError: () => {
        setNote(null);
        setState('notDerived');
      },
    });
  }

  const label = metricLabel(metric);
  const about = describeRow(t, format, entry, hideNames);
  // The column captions, shown before each cell when a narrow screen stacks the row.
  const captions = {
    metric: t('recording.metricColumn'),
    value: t('recording.value'),
    status: t('recording.status'),
    comment: t('recording.comment'),
    state: t('recording.stateColumn'),
  };
  const metricCell = (
    <th scope="row" data-label={captions.metric} data-cell="metric">
      <Typography component="span" variant="bodyCompactStrong" sx={{ display: 'block' }}>
        <MetricName metric={metric} />
      </Typography>
      <Typography
        component="span"
        variant="body2"
        data-facts
        sx={{ display: 'block', color: 'var(--ds-text-secondary)' }}
      >
        {about.parent && (
          <>
            {t(`recording.${about.parent.kind}`)}{' '}
            {about.parent.kind === 'project' ? (
              <Box component="span" data-identifier sx={{ fontFamily: 'var(--ds-fontFamilyCode)' }}>
                {about.parent.name}
              </Box>
            ) : (
              about.parent.name
            )}
            {' · '}
          </>
        )}
        {about.facts
          .map((fact, index) => (index === 0 && about.parent ? goesOn(fact) : fact))
          .join(' · ')}
      </Typography>
    </th>
  );

  if (mode === 'readOnly') {
    const recorded = entry.value !== null || entry.rag !== null;
    return (
      <tr data-metric={metric.id}>
        {metricCell}
        <td data-label={captions.value} data-cell="value">
          <Typography component="span" variant="bodyCompactStrong">
            {entry.rag
              ? t(`status.${entry.rag}`)
              : format.metricValue(entry.value, metric.decimals, '')}
          </Typography>
          {recorded && !rag && metric.unit && (
            <Box component="span" sx={{ ml: 'var(--ds-spacing-2)' }}>
              <Unit>{metric.unit}</Unit>
            </Box>
          )}
        </td>
        <td data-label={captions.status} data-cell="status">
          <StatusChip status={entry.status} byHand={entry.set_by_hand} />
        </td>
        <td data-label={captions.comment} data-cell="comment">
          <Typography component="span" variant="bodyCompact" sx={{ overflowWrap: 'anywhere' }}>
            {entry.comment ?? '—'}
          </Typography>
        </td>
        <td data-label={captions.state} data-cell="state" />
      </tr>
    );
  }

  const commentError = lacksComment && state === 'commentNeeded' && (!rag || passedBy);
  const error =
    state === 'notANumber'
      ? t('recording.notANumber', {
          example:
            metric.decimals > 0
              ? format.metricValue('95.3', 1, '')
              : format.metricValue('3', 0, ''),
        })
      : state === 'failed'
        ? describeFailure(t, record.error)
        : state === 'notDerived'
          ? notDerivedMessage(t, entry, derive.error)
          : commentError
            ? rag
              ? t('rag.commentNeeded', { status: t(`status.${colour as Colour}`) })
              : t('recording.commentNeeded')
            : undefined;
  const meaning = rag && colour ? meaningOf(metric.metric_type, colour) : null;
  const information = [
    note,
    meaning && colour ? t('rag.meaning', { status: t(`status.${colour}`), meaning }) : null,
    rag && lacksComment && !commentError ? t('recording.addComment') : null,
  ].filter((line): line is string => Boolean(line));
  const hasMessage = information.length > 0 || Boolean(corrected) || Boolean(error);
  const describedBy = hasMessage ? id('message') : undefined;
  const byHand = !rag && colour !== '';
  const status = byHand ? colour : entry.status;
  const caption = byHand
    ? t('tile.byHand', { status: t(`status.${colour}`) })
    : t(`status.${status}`);
  // A correction marks what was corrected; otherwise whatever is recorded is marked.
  const recorded =
    state === 'saved' ||
    (mode === 'edit' && state === 'idle' && (entry.value !== null || entry.rag !== null));

  return (
    <>
      <tr data-metric={metric.id} data-message={hasMessage || undefined}>
        {metricCell}
        {rag ? (
          <td data-label={captions.value} data-cell="value" colSpan={2}>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={colour || null}
              disabled={locked}
              aria-label={t('rag.valueLabel', { name: label })}
              aria-describedby={describedBy}
              onChange={(_, next: Colour | null) => choose(next ?? '')}
            >
              {COLOURS.map((option) => (
                <ToggleButton key={option} value={option}>
                  <StatusIcon status={option} />
                  {t(`status.${option}`)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </td>
        ) : (
          <>
            <td data-label={captions.value} data-cell="value">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}>
                <Box sx={{ width: 120, flexShrink: 0 }}>
                  <CellField
                    id={id('number')}
                    label={t('recording.valueLabel', { name: label })}
                    describedBy={describedBy}
                    htmlInput={{ inputMode: 'decimal', size: 10 }}
                    value={value}
                    disabled={locked}
                    error={state === 'notANumber'}
                    onChange={(text) => {
                      setValue(text);
                      // Typed over, the number is no longer the one the note names.
                      setNote(null);
                    }}
                    onBlur={() => save()}
                  />
                </Box>
                {metric.unit && <Unit>{metric.unit}</Unit>}
                {metric.derivation && (
                  <Button
                    variant="text"
                    size="small"
                    aria-label={t('recording.deriveLabel', { name: label })}
                    disabled={derive.isPending || locked}
                    onClick={handleDerive}
                  >
                    {derive.isPending ? t('recording.deriving') : t('recording.derive')}
                  </Button>
                )}
              </Box>
            </td>
            <td data-label={captions.status} data-cell="status">
              <StatusMenuChip<Colour | ''>
                id={id('status')}
                status={status}
                caption={caption}
                label={`${t('recording.statusLabel', { name: label })}, ${caption}`}
                value={colour}
                disabled={locked}
                onChange={choose}
                options={[
                  {
                    value: '',
                    caption: t('recording.automatic'),
                    icon: <AutoModeRoundedIcon aria-hidden fontSize="small" />,
                  },
                  ...COLOURS.map((option) => ({
                    value: option,
                    caption: t(`status.${option}`),
                    icon: <StatusIcon status={option} />,
                  })),
                ]}
              />
            </td>
          </>
        )}
        <td data-label={captions.comment} data-cell="comment">
          <CellField
            id={id('comment')}
            label={t('recording.commentLabel', { name: label })}
            placeholder={t(
              needsComment(colour) ? 'recording.commentRequired' : 'recording.comment',
            )}
            describedBy={needsComment(colour) ? describedBy : undefined}
            value={comment}
            disabled={locked}
            error={commentError}
            onChange={setComment}
            onBlur={() => {
              setPassedBy(true);
              save();
            }}
          />
        </td>
        <td data-label={captions.state} data-cell="state">
          {state === 'saving' ? (
            <CircularProgress size={20} aria-hidden />
          ) : state === 'notANumber' || state === 'failed' ? (
            <ErrorRoundedIcon aria-hidden fontSize="small" color="error" />
          ) : recorded ? (
            <CheckCircleRoundedIcon aria-hidden fontSize="small" color="success" />
          ) : null}
          <span className="visually-hidden" aria-live="polite">
            {state === 'saving' && t('recording.saving')}
            {state === 'saved' && t('recording.saved')}
          </span>
        </td>
      </tr>
      {hasMessage && (
        <tr data-row="message">
          <td id={id('message')} colSpan={COLUMNS}>
            {information.length > 0 && (
              <Message icon={<InfoRoundedIcon aria-hidden />}>{information.join(' ')}</Message>
            )}
            {corrected && !error && (
              <Message icon={<HistoryRoundedIcon aria-hidden />}>{corrected}</Message>
            )}
            {error && (
              <Message icon={<InfoRoundedIcon aria-hidden />} alert>
                {error}
              </Message>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

function Unit({ children }: { children: ReactNode }) {
  return (
    <Typography component="span" variant="bodyCompact" sx={{ color: 'var(--ds-text-secondary)' }}>
      {children}
    </Typography>
  );
}

/** What a row has to say, on the line under it. */
function Message({
  icon,
  alert = false,
  children,
}: {
  icon: ReactNode;
  alert?: boolean;
  children: ReactNode;
}) {
  return (
    <Typography
      component="p"
      variant="body2"
      role={alert ? 'alert' : undefined}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--ds-spacing-2)',
        color: alert ? 'var(--ds-text-error)' : 'var(--ds-text-secondary)',
        '& svg': { width: 'var(--ds-spacing-4)', height: 'var(--ds-spacing-4)', flexShrink: 0 },
      }}
    >
      {icon}
      {children}
    </Typography>
  );
}
