import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { DsIconButton } from '../../../vendor/psei-ds/adapters/mui/DsIconButton';
import { metricLabel } from '../../api/metricLabel';
import {
  COLOURS,
  meaningOf,
  type BoardMetric,
  type DerivedValue,
  type MetricDefinition,
  type Status,
  type TrendPoint,
} from '../../api/metrics';
import { CHART_AXIS, CHART_GRID, CHART_TOOLTIP } from '../../ds/local/chart';
import { DataTable } from '../../ds/local/DataTable';
import { Disclosure } from '../../ds/local/Disclosure';
import { plotted, RAG_LEVEL, StatusDot } from '../../ds/local/Sparkline';
import { StatusChip } from '../../ds/local/StatusChip';
import { WIDE_DIALOG } from '../../ds/local/wideDialog';
import { describeFailure } from '../../i18n/apiErrors';
import { useFormat } from '../../i18n/format';
import { describeThreshold, describeValue } from '../metrics/display';
import { useThresholds, useTrend } from '../metrics/useMetrics';
import { notDerivedMessage, sameDecimal } from './derivationMessages';
import { MetricName } from './MetricName';
import { useDerivation } from './useBoard';

/** What was recorded: a number, or a RAG status. */
type Recorded = Pick<TrendPoint, 'value' | 'rag'>;

/**
 * One meeting as the chart plots it: the number, or the level of a RAG status,
 * each boundary in force then, and the target value in force then, where that
 * version has one.
 */
export interface TrendRow {
  date: string;
  value: number | null;
  status: Status;
  target: number | null;
  greenLo: number | null;
  greenHi: number | null;
  amberLo: number | null;
  amberHi: number | null;
}

const plot = (value: string | null | undefined) =>
  value === null || value === undefined ? null : Number(value);

/**
 * The chart's rows. Each carries the boundaries in force on its own date, so a
 * new version shows as a step at the first meeting it applies to.
 */
export function trendRows(points: TrendPoint[]): TrendRow[] {
  return points.map((point) => ({
    date: point.date,
    value: plotted(point),
    status: point.status,
    target: plot(point.threshold?.target_value),
    greenLo: plot(point.threshold?.green_lo),
    greenHi: plot(point.threshold?.green_hi),
    amberLo: plot(point.threshold?.amber_lo),
    amberHi: plot(point.threshold?.amber_hi),
  }));
}

const BOUND_LINES = [
  ['greenLo', 'var(--bmapp-chart-green)', undefined],
  ['greenHi', 'var(--bmapp-chart-green)', undefined],
  ['amberLo', 'var(--bmapp-chart-amber)', '4 3'],
  ['amberHi', 'var(--bmapp-chart-amber)', '4 3'],
] as const;

const SECONDARY = { color: 'var(--ds-text-secondary)' };
const PLAIN_LIST = {
  listStyle: 'none',
  m: 0,
  p: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-spacing-3)',
} as const;

/**
 * A metric's detail, over the board: how it stands at the meeting shown and
 * what it is judged by, its trend over every meeting of its team with the
 * threshold drawn as a stepped line and the target value as one of its own,
 * and beneath it the recorded values, the corrections and the threshold
 * history. The board's "Hide names" holds here too: who recorded a threshold
 * or corrected a value is left out. A derived metric also has its sources for
 * the meeting the board shows, worked out again when asked for. A RAG metric
 * has no threshold, so nothing about one.
 *
 * No Figma frame yet (stage 7): the content of the old window in the design
 * system's dialog (design decision 6).
 */
export function MetricDetail({
  teamId,
  metric,
  onClose,
  hideNames = false,
  meeting,
  entry,
}: {
  teamId: string;
  metric: MetricDefinition;
  onClose: () => void;
  hideNames?: boolean;
  /** The meeting the board shows; the status and the sources are about it alone. */
  meeting?: { id: string; date: string };
  /** The metric at that meeting. */
  entry?: BoardMetric;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const trend = useTrend(teamId, metric.id);
  const headingId = `detail-${metric.id}-heading`;
  const rag = metric.value_domain === 'rag';
  const show = (recorded: Recorded) => describeValue(t, format, metric, recorded);

  return (
    <Dialog open onClose={onClose} aria-labelledby={headingId} sx={WIDE_DIALOG}>
      <DialogTitle
        id={headingId}
        sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}
      >
        <Box component="span" sx={{ flex: 1 }}>
          <MetricName metric={metric} />
        </Box>
        <DsIconButton
          autoFocus
          icon={<CloseRoundedIcon />}
          aria-label={t('detail.close')}
          color="dark"
          variant="text"
          size="medium"
          onClick={onClose}
        />
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-6)' }}>
          {entry && meeting && <Standing entry={entry} date={meeting.date} />}

          {metric.derivation && meeting && (
            <SourcesSection
              teamId={teamId}
              metric={metric}
              meeting={meeting}
              recorded={entry?.value ?? null}
            />
          )}

          {trend.isPending ? (
            <Typography variant="bodyCompact">{t('detail.loading')}</Typography>
          ) : trend.isError ? (
            <Alert severity="error">
              {describeFailure(t, trend.error) ?? t('detail.loadFailed')}
            </Alert>
          ) : (
            <>
              <TrendChart
                name={metricLabel(metric)}
                rows={trendRows(trend.data.points)}
                dateLabel={format.meetingDate}
                rag={rag}
              />
              <table className="visually-hidden">
                <caption>{t(rag ? 'rag.chartData' : 'detail.chartData')}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t('detail.meeting')}</th>
                    <th scope="col">{t('detail.value')}</th>
                    <th scope="col">{t('detail.status')}</th>
                    {!rag && <th scope="col">{t('detail.thresholdColumn')}</th>}
                  </tr>
                </thead>
                <tbody>
                  {trend.data.points.map((point) => (
                    <tr key={point.meeting_id}>
                      <th scope="row">{format.meetingDate(point.date)}</th>
                      <td>{show(point)}</td>
                      <td>{t(`status.${point.status}`)}</td>
                      {!rag && <td>{describeThreshold(t, format, metric, point.threshold)}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>

              <Part id={`${headingId}-values`} heading={t('detail.valuesHeading')}>
                <ValuesGrid
                  labelledBy={`${headingId}-values`}
                  points={trend.data.points}
                  show={show}
                />
              </Part>

              <Part id={`${headingId}-corrections`} heading={t('detail.correctionsHeading')}>
                {trend.data.corrections.length === 0 ? (
                  <Typography variant="bodyCompact" sx={SECONDARY}>
                    {t('detail.noCorrections')}
                  </Typography>
                ) : (
                  <Box component="ul" sx={PLAIN_LIST}>
                    {trend.data.corrections.map((correction) => {
                      const corrected = trend.data.points.find(
                        (point) => point.meeting_id === correction.meeting_id,
                      );
                      return (
                        <Entry
                          key={correction.id}
                          when={corrected ? format.meetingDate(corrected.date) : ''}
                          what={t('detail.correction', {
                            old: show({ value: correction.old_value, rag: correction.old_rag }),
                            new: show({ value: correction.new_value, rag: correction.new_rag }),
                          })}
                          why={correction.reason}
                          by={hideNames ? null : correction.corrected_by_display_name}
                          at={correction.corrected_at}
                        />
                      );
                    })}
                  </Box>
                )}
              </Part>
            </>
          )}

          {!rag && <ThresholdHistory teamId={teamId} metric={metric} hideNames={hideNames} />}
        </Box>
      </DialogContent>
    </Dialog>
  );
}

function Part({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-3)' }}
    >
      <Typography id={id} variant="h3">
        {heading}
      </Typography>
      {children}
    </Box>
  );
}

/** One thing that happened: when it took effect, what it was, why and by whom. */
function Entry({
  when,
  what,
  why,
  by,
  at,
}: {
  when: string;
  what: string;
  why: string;
  /** Left out while names are hidden. */
  by: string | null;
  at: string;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const recorded =
    by === null
      ? format.dateTime(at)
      : t('detail.recordedBy', { name: by, date: format.dateTime(at) });
  return (
    <Box component="li">
      <Typography variant="bodyCompact" component="p">
        <strong>{when}</strong> {what}
      </Typography>
      <Typography variant="body2" sx={SECONDARY}>
        {why} · {recorded}
      </Typography>
    </Box>
  );
}

/** The status at the meeting shown and what it is judged by, in full. */
function Standing({ entry, date }: { entry: BoardMetric; date: string }) {
  const { t } = useTranslation();
  const format = useFormat();
  const { metric } = entry;
  const judgedBy =
    metric.value_domain === 'rag'
      ? meaningOf(metric.metric_type, entry.rag)
      : describeThreshold(t, format, metric, entry.threshold);
  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}
    >
      <StatusChip status={entry.status} byHand={entry.set_by_hand} />
      <Typography variant="bodyCompact" component="p" data-testid="detail-standing">
        {[t('detail.judgedAt', { date: format.meetingDate(date) }), judgedBy]
          .filter(Boolean)
          .join(' · ')}
      </Typography>
    </Box>
  );
}

/** The versions of the metric's threshold, its type's when it is linked to one. */
function ThresholdHistory({
  teamId,
  metric,
  hideNames,
}: {
  teamId: string;
  metric: MetricDefinition;
  hideNames: boolean;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const thresholds = useThresholds(teamId, metric.id);
  return (
    <Part id={`detail-${metric.id}-thresholds`} heading={t('detail.thresholdsHeading')}>
      {thresholds.isPending ? (
        <Typography variant="bodyCompact">{t('detail.loading')}</Typography>
      ) : thresholds.isError ? (
        <Alert severity="error">{t('detail.loadFailed')}</Alert>
      ) : thresholds.data.length === 0 ? (
        <Typography variant="bodyCompact" sx={SECONDARY}>
          {t('detail.noThresholds')}
        </Typography>
      ) : (
        <Box component="ul" sx={PLAIN_LIST}>
          {thresholds.data.map((version) => (
            <Entry
              key={version.id}
              when={t('threshold.effectiveFrom', {
                date: format.meetingDate(version.effective_from),
              })}
              what={describeThreshold(t, format, metric, version)}
              why={version.reason}
              by={hideNames ? null : version.recorded_by_display_name}
              at={version.recorded_at}
            />
          ))}
        </Box>
      )}
    </Part>
  );
}

/**
 * Where a derived value comes from, collapsed until opened. Opening it derives
 * the number again - nothing is recorded - so it shows the sources as they are
 * now, and says so when they no longer give the number recorded.
 */
function SourcesSection({
  teamId,
  metric,
  meeting,
  recorded,
}: {
  teamId: string;
  metric: MetricDefinition;
  meeting: { id: string; date: string };
  recorded: string | null;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const [open, setOpen] = useState(false);
  // Once opened, the answer is kept: closing and reopening asks nothing again.
  const [asked, setAsked] = useState(false);
  const derivation = useDerivation(teamId, meeting.id, metric.id, asked);

  return (
    <Disclosure
      id={`detail-${metric.id}-sources`}
      summary={t('detail.sourcesHeading')}
      open={open}
      onToggle={(next) => {
        setOpen(next);
        if (next) setAsked(true);
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-3)' }}>
        <Typography variant="body2" sx={SECONDARY}>
          {t('detail.sourcesIntro', { date: format.meetingDate(meeting.date) })}
        </Typography>
        {derivation.isPending ? (
          <Typography variant="bodyCompact">{t('detail.sourcesLoading')}</Typography>
        ) : derivation.isError ? (
          <Alert severity="error">{notDerivedMessage(t, { metric }, derivation.error)}</Alert>
        ) : (
          <SourcesTable metric={metric} derived={derivation.data} recorded={recorded} />
        )}
      </Box>
    </Disclosure>
  );
}

function SourcesTable({
  metric,
  derived,
  recorded,
}: {
  metric: MetricDefinition;
  derived: DerivedValue;
  recorded: string | null;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const weighted = derived.sources.some((source) => source.weight !== null);
  const delta = derived.kind === 'delta';
  // Every place the number has, never rounded to the metric's decimals: a
  // difference in the sixth place is still a difference.
  const exact = (value: string) =>
    metric.unit ? `${format.exactDecimal(value)}\u00a0${metric.unit}` : format.exactDecimal(value);

  return (
    <>
      <DataTable
        label={t('detail.sourcesLabel', { name: metric.name })}
        columns={[
          { header: t('detail.sourceMetric') },
          { header: t('detail.sourceTeam') },
          { header: t('detail.sourceMeeting') },
          { header: t('detail.sourceNumber'), align: 'right' },
          ...(weighted ? [{ header: t('detail.sourceWeight'), align: 'right' } as const] : []),
          ...(delta ? [{ header: t('detail.sourcePrevious'), align: 'right' } as const] : []),
        ]}
        rows={derived.sources.map((source) => ({
          key: `${source.team.id}/${source.metric.id}`,
          cells: [
            source.metric.name,
            source.team.name,
            format.meetingDate(source.date),
            format.exactDecimal(source.value),
            ...(weighted ? [source.weight === null ? '' : format.exactDecimal(source.weight)] : []),
            ...(delta
              ? [
                  source.previous
                    ? t('detail.sourcePreviousValue', {
                        value: format.exactDecimal(source.previous.value),
                        date: format.meetingDate(source.previous.date),
                      })
                    : '',
                ]
              : []),
          ],
        }))}
      />
      <Typography variant="bodyCompactStrong">
        {t('detail.derivedValue', { value: exact(derived.value) })}
      </Typography>
      {recorded !== null && !sameDecimal(recorded, derived.value) && (
        <Alert severity="warning">
          {t('detail.sourcesChanged', { recorded: exact(recorded), derived: exact(derived.value) })}
        </Alert>
      )}
    </>
  );
}

/** The trend. A RAG metric's axis has its three levels, named in words. */
function TrendChart({
  name,
  rows,
  dateLabel,
  rag,
}: {
  name: string;
  rows: TrendRow[];
  dateLabel: (date: string) => string;
  rag: boolean;
}) {
  const { t } = useTranslation();
  const levelName = (level: number) => {
    const colour = COLOURS.find((candidate) => RAG_LEVEL[candidate] === level);
    return colour ? t(`status.${colour}`) : '';
  };
  const present = new Set(
    BOUND_LINES.filter(([key]) => rows.some((row) => row[key] !== null)).map(([key]) => key),
  );
  return (
    <div role="img" aria-label={t('detail.chartLabel', { name })}>
      <LineChart
        responsive
        style={{ width: '100%', height: 240 }}
        data={rows}
        margin={{ top: 8, right: 16, bottom: 8, left: 0 }}
      >
        <CartesianGrid {...CHART_GRID} />
        <XAxis dataKey="date" tickFormatter={dateLabel} {...CHART_AXIS} />
        <YAxis
          // Half a level of room at each end, so a point never sits on the edge.
          {...(rag
            ? {
                domain: [0.5, 3.5],
                ticks: Object.values(RAG_LEVEL),
                interval: 0,
                tickFormatter: levelName,
              }
            : { domain: ['auto', 'auto'] })}
          {...CHART_AXIS}
          width={rag ? 72 : 48}
        />
        <Tooltip
          {...(rag && {
            formatter: (level: unknown) => [levelName(Number(level)), t('detail.status')],
          })}
          labelFormatter={(label) => dateLabel(String(label))}
          {...CHART_TOOLTIP}
        />
        {BOUND_LINES.filter(([key]) => present.has(key)).map(([key, colour, dash]) => (
          <Line
            key={key}
            type="stepAfter"
            dataKey={key}
            stroke={colour}
            strokeDasharray={dash}
            strokeWidth={1.5}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        ))}
        {rows.some((row) => row.target !== null) && (
          <Line
            type="stepAfter"
            dataKey="target"
            stroke="var(--bmapp-chart-target)"
            strokeDasharray="8 4"
            strokeWidth={1.5}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        )}
        <Line
          type={rag ? 'stepAfter' : 'linear'}
          dataKey="value"
          stroke="var(--bmapp-chart-line)"
          strokeWidth={2}
          // As on the tile: a meeting without a RAG status is a gap.
          connectNulls={!rag}
          dot={StatusDot}
          isAnimationActive={false}
        />
      </LineChart>
    </div>
  );
}

/**
 * Every meeting with something recorded, newest first, as a grid. The date is
 * the meeting's ISO date as the API sends it, the same in both languages, so
 * it sorts and compares at a glance; the number follows the active language.
 */
function ValuesGrid({
  labelledBy,
  points,
  show,
}: {
  labelledBy: string;
  points: TrendPoint[];
  show: (entry: Recorded) => string;
}) {
  const { t } = useTranslation();
  const recorded = points
    .filter(
      (point) => point.value !== null || point.rag || point.manual_status !== null || point.comment,
    )
    .reverse();
  if (recorded.length === 0) {
    return (
      <Typography variant="bodyCompact" sx={SECONDARY}>
        {t('detail.noValues')}
      </Typography>
    );
  }
  return (
    <DataTable
      labelledBy={labelledBy}
      columns={[
        { header: t('detail.date') },
        { header: t('detail.value'), align: 'right' },
        { header: t('detail.status') },
        { header: t('detail.commentColumn'), width: '50%' },
      ]}
      rows={recorded.map((point) => ({
        key: point.meeting_id,
        cells: [
          point.date,
          show(point),
          <StatusChip key="status" status={point.status} byHand={point.set_by_hand} />,
          point.comment,
        ],
      }))}
    />
  );
}
