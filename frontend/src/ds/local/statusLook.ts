/**
 * How a status looks on the pages built from the design system: the chip's
 * role, the colour of a chart's point. The word always comes with it.
 */
import type { Status } from '../../api/metrics';

export const STATUS_ROLE = {
  green: 'success',
  amber: 'warning',
  red: 'error',
  no_data: 'default',
  no_threshold: 'default',
} as const satisfies Record<Status, string>;

/** ds-odstepstwa: O-02 - a chart point's colour; none where the status has no colour. */
export function chartColour(status: Status): string | undefined {
  return status === 'green' || status === 'amber' || status === 'red'
    ? `var(--bmapp-chart-${status})`
    : undefined;
}
