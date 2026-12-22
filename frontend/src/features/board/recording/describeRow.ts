/**
 * What a row of the recording view says under a metric's name, in the active
 * language: "Target ≥ 99.50 % · amber from 94.53 % · previously 99.40 % ·
 * Adam Walek", or for a project's metric what it belongs to first.
 */
import type { TFunction } from 'i18next';
import type { BoardMetric, Threshold } from '../../../api/metrics';
import type { useFormat } from '../../../i18n/format';
import { describeTarget, describeValue } from '../../metrics/display';

type Format = ReturnType<typeof useFormat>;

/**
 * A boundary worked out from a tolerance may have more places than anyone
 * reads: two are enough to type a value by, or the metric's own if it has more.
 */
function boundary(format: Format, value: string, decimals: number): string {
  const rounded = String(Number(Number(value).toFixed(Math.max(2, decimals))));
  return format.exactDecimal(rounded, decimals);
}

/** Where amber begins, or null where there is no threshold or no amber zone. */
function describeAmber(
  t: TFunction,
  format: Format,
  { metric }: BoardMetric,
  threshold: Threshold | null,
): string | null {
  if (!threshold || metric.direction === null) return null;
  const { green_lo, green_hi, amber_lo, amber_hi } = threshold;
  const differs = (a: string | null, b: string | null) =>
    a !== null && b !== null && Number(a) !== Number(b);
  const show = (value: string | null) =>
    value === null ? '—' : boundary(format, value, metric.decimals);
  const unit = metric.unit ? `\u00a0${metric.unit}` : '';
  switch (metric.direction) {
    case 'higher_is_better':
      return differs(green_lo, amber_lo)
        ? t('recording.amberFrom', { value: show(amber_lo) + unit })
        : null;
    case 'lower_is_better':
      return differs(green_hi, amber_hi)
        ? t('recording.amberTo', { value: show(amber_hi) + unit })
        : null;
    case 'within_band':
      return differs(green_lo, amber_lo) || differs(green_hi, amber_hi)
        ? t('recording.amberBand', { lo: show(amber_lo), hi: show(amber_hi) + unit })
        : null;
  }
}

export interface RowText {
  /** Whom the metric belongs to: a project, whose code is an identifier, or a product. */
  parent: { kind: 'project' | 'product'; name: string } | null;
  facts: string[];
}

export function describeRow(
  t: TFunction,
  format: Format,
  entry: BoardMetric,
  hideNames: boolean,
): RowText {
  const { metric, threshold } = entry;
  const target =
    metric.direction === null ? t('rag.kind') : describeTarget(t, format, metric, threshold);
  return {
    parent: metric.project
      ? { kind: 'project', name: metric.project.code }
      : metric.product
        ? { kind: 'product', name: metric.product.name }
        : null,
    facts: [
      target,
      describeAmber(t, format, entry, threshold),
      t('recording.previous', {
        value: describeValue(t, format, metric, {
          value: entry.previous,
          rag: entry.previous_rag,
        }),
      }),
      hideNames ? null : (metric.owner?.display_name ?? t('readiness.noOwner')),
    ].filter((fact): fact is string => fact !== null),
  };
}
