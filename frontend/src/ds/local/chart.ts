/**
 * What every chart shares: axes, grid and tooltip in the design system's
 * type and colours, whichever theme is on.
 *
 * ds-odstepstwa: O-02. The design system leaves charts to each application
 * (here Recharts) and has no chart tokens yet.
 */
export const CHART_GRID = { stroke: 'var(--bmapp-chart-grid)', vertical: false } as const;

/** `labelMedium` 12: SVG text takes no CSS class from the theme. */
export const CHART_AXIS = {
  stroke: 'var(--bmapp-chart-grid)',
  tick: {
    fill: 'var(--bmapp-chart-axis)',
    fontSize: 'var(--ds-typographySize-labelMedium)',
    fontFamily: 'var(--ds-fontFamily)',
  },
} as const;

export const CHART_TOOLTIP = {
  contentStyle: {
    background: 'var(--ds-surface-overlay)',
    border: 'var(--ds-borderWidth-sm) solid var(--ds-border-default)',
    borderRadius: 'var(--ds-borderRadius-md)',
    fontSize: 'var(--ds-typographySize-labelMedium)',
  },
  labelStyle: { color: 'var(--ds-text-primary)' },
  itemStyle: { color: 'var(--ds-text-primary)' },
} as const;
