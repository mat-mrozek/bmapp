import Box from '@mui/material/Box';
import type { MetricParent } from '../../api/metrics';

/**
 * `metricLabel()` for a page built from the design system: a project's code is
 * an identifier, so it is set in the code typeface; a product's name is not.
 */
export function MetricName({ metric }: { metric: MetricParent & { name: string } }) {
  if (metric.project) {
    return (
      <>
        <Box component="span" data-identifier sx={{ fontFamily: 'var(--ds-fontFamilyCode)' }}>
          {metric.project.code}
        </Box>
        {` · ${metric.name}`}
      </>
    );
  }
  return <>{metric.product ? `${metric.product.name} · ${metric.name}` : metric.name}</>;
}
