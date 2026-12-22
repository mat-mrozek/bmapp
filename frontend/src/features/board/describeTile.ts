/**
 * What a metric's tile says, in the active language. Kept apart from how it
 * is drawn, so the rules - what a change is measured in, what stands in for a
 * missing value - are stated once.
 */
import type { TFunction } from 'i18next';
import type { BoardMetric } from '../../api/metrics';
import type { ChangeIcon } from '../../ds/local/MetricCardContent';
import type { useFormat } from '../../i18n/format';
import { describeTarget } from '../metrics/display';

type Format = ReturnType<typeof useFormat>;

export interface TileText {
  value: string;
  unit: string;
  target: string | null;
  change: string | null;
  changeIcon: ChangeIcon;
  changeVerdict: string | null;
}

export function describeTile(
  t: TFunction,
  format: Format,
  entry: BoardMetric,
  hideNames: boolean,
): TileText {
  const { metric } = entry;
  const recorded = entry.value !== null || entry.rag !== null;
  return {
    value: entry.rag
      ? t(`status.${entry.rag}`)
      : format.metricValue(entry.value, metric.decimals, ''),
    unit: entry.value !== null ? metric.unit : '',
    target: [
      describeTarget(t, format, entry.metric, entry.threshold),
      entry.comment ? t('tile.comment', { comment: entry.comment }) : null,
    ]
      .filter(Boolean)
      .join(' · '),
    ...(recorded ? describeChange(t, format, entry) : describeOwner(t, entry, hideNames)),
  };
}

type Change = Pick<TileText, 'change' | 'changeIcon' | 'changeVerdict'>;

function describeChange(t: TFunction, format: Format, entry: BoardMetric): Change {
  const { metric, change, improvement, rag, previous_rag: previousRag } = entry;
  const verdict = improvement === null ? null : t(improvement ? 'tile.better' : 'tile.worse');
  if (rag ? previousRag === null : change === null) {
    return { change: t('tile.nothingToCompare'), changeIcon: 'flat', changeVerdict: null };
  }
  if (rag ? previousRag === rag : Number(change) === 0) {
    return { change: t('tile.noChange'), changeIcon: 'flat', changeVerdict: null };
  }
  if (rag) {
    return {
      change: t('rag.was', { status: t(`status.${previousRag!}`) }),
      changeIcon: improvement ? 'up' : 'down',
      changeVerdict: verdict,
    };
  }
  const falling = change!.startsWith('-');
  const magnitude = format.metricValue(
    falling ? change!.slice(1) : change,
    metric.decimals,
    // A difference between two percentages is measured in percentage points.
    metric.unit === '%' ? t('tile.points') : metric.unit,
  );
  return {
    change: t('tile.since', { change: `${falling ? '−' : '+'}${magnitude}` }),
    changeIcon: falling ? 'down' : 'up',
    changeVerdict: verdict,
  };
}

/** A tile with nothing recorded says who is to record it. */
function describeOwner(t: TFunction, entry: BoardMetric, hideNames: boolean): Change {
  const owner = entry.metric.owner;
  return {
    change: hideNames
      ? null
      : owner
        ? t('tile.owner', { name: owner.display_name })
        : t('tile.noOwner'),
    changeIcon: 'person',
    changeVerdict: null,
  };
}
