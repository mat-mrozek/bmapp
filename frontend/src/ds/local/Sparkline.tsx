/**
 * `sparkline` (BM-app Figma 6:1566, a placeholder there): a metric's last
 * meetings at a glance, 40 px tall across its container, with the last value
 * marked in its status colour.
 *
 * ds-odstepstwa: O-01, O-02.
 *
 * The numbers become floats here, and only here: this is a picture, and no
 * status is ever decided from it. RAG statuses are steps between three fixed
 * levels, with nothing drawn across a meeting that has none: there is no value
 * between two statuses to suggest.
 */
import Box from '@mui/material/Box';
import { Line, LineChart, YAxis } from 'recharts';
import type { Colour, SparklinePoint, Status } from '../../api/metrics';
import { chartColour } from './statusLook';

const HEIGHT = 40;

/** Where each RAG status is plotted: evenly spaced, green at the top. */
export const RAG_LEVEL: Record<Colour, number> = { red: 1, amber: 2, green: 3 };

/** A point's height on a chart: its number, its RAG status's level, or a gap. */
export function plotted(point: Pick<SparklinePoint, 'value' | 'rag'>): number | null {
  if (point.rag) return RAG_LEVEL[point.rag];
  return point.value === null ? null : Number(point.value);
}

interface DotProps {
  cx?: number;
  cy?: number;
  index?: number;
  payload?: { status: Status; value: number | null };
}

/** A point painted with its status; one with no status colour is left as a ring. */
export function StatusDot({ cx, cy, payload, index }: DotProps) {
  if (cx === undefined || cy === undefined || !payload || payload.value === null) {
    return <g key={index} />;
  }
  const colour = chartColour(payload.status);
  return (
    <circle
      key={index}
      cx={cx}
      cy={cy}
      r={4}
      fill={colour ?? 'var(--ds-surface-default)'}
      stroke={colour ?? 'var(--bmapp-chart-line)'}
      strokeWidth={1}
    />
  );
}

export function Sparkline({
  points,
  faded = false,
  label,
}: {
  points: SparklinePoint[];
  /** Drawn pale: the meeting shown has no value, so the line is history only. */
  faded?: boolean;
  /** What it shows, where nothing beside it says so. Without one it is decoration. */
  label?: string;
}) {
  const data = points.map((point) => ({
    value: plotted(point),
    status: faded ? ('no_data' as const) : point.status,
  }));
  const last = data.map((point) => point.value !== null).lastIndexOf(true);
  const rag = points.some((point) => point.rag);

  return (
    <Box
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      data-points={points.length}
      sx={{ height: HEIGHT, width: '100%', ...(faded && { opacity: 'var(--ds-opacity-36)' }) }}
    >
      {last >= 0 && (
        <LineChart
          responsive
          style={{ width: '100%', height: HEIGHT }}
          data={data}
          margin={{ top: 6, right: 6, bottom: 6, left: 0 }}
          accessibilityLayer={false}
        >
          <YAxis hide domain={rag ? [RAG_LEVEL.red, RAG_LEVEL.green] : ['auto', 'auto']} />
          <Line
            type={rag ? 'stepAfter' : 'linear'}
            dataKey="value"
            stroke="var(--bmapp-chart-line)"
            strokeWidth={2}
            isAnimationActive={false}
            connectNulls={!rag}
            dot={(props) =>
              props.index === last ? <StatusDot key={last} {...props} /> : <g key={props.index} />
            }
            activeDot={false}
          />
        </LineChart>
      )}
    </Box>
  );
}
