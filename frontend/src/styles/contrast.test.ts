/**
 * Both themes have to stay legible.
 *
 * The design system's tokens are audited in both themes, read from the vendored
 * psei-ds package. The pages that have not moved to MUI yet take the same
 * tokens under theme.css's old names, so what is checked of theme.css is that
 * it holds no colour of its own, and the pairs those pages draw.
 *
 * Colours are read from the source files and resolved to sRGB here rather than
 * being restated, so a colour changed in a release or by hand in a stylesheet
 * is checked by this test rather than quietly dropping below the threshold.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Read from disk rather than imported: Vite would hand back the processed
// stylesheet, and it is the source tokens that are being audited.
const css = readFileSync(resolve(process.cwd(), 'src/styles/theme.css'), 'utf8');

/**
 * The design system's resolved tokens: every token's light value, and the
 * values that differ in the dark theme (`resolved/tokens.desktop.json`).
 */
const resolved = JSON.parse(
  readFileSync(resolve(process.cwd(), 'vendor/psei-ds/resolved/tokens.desktop.json'), 'utf8'),
) as { medium: Record<string, string>; dark: Record<string, string> };

type ThemeName = 'dark' | 'light';
type Tokens = Map<string, string>;
type Rgb = [number, number, number];

function designSystemTokens(theme: ThemeName): Tokens {
  return new Map(
    Object.entries(theme === 'dark' ? { ...resolved.medium, ...resolved.dark } : resolved.medium),
  );
}

/** A design-system token by its Figma path, `surface/page` for `--ds-surface-page`. */
function ds(theme: ThemeName, path: string): string {
  const name = `--ds-${path.replaceAll('/', '-')}`;
  const value = designSystemTokens(theme).get(name);
  if (value === undefined) {
    throw new Error(`the design system has no ${name}`);
  }
  return value;
}

/** The design-system path each of theme.css's colour names stands for. */
const LEGACY = new Map(
  [
    ...css.matchAll(
      /^\s*(--[\w-]+):\s*var\(--ds-((?:surface|border|text|primary|success|warning|error)-\w+)\);$/gm,
    ),
  ].map((match) => [match[1]!, match[2]!.replace('-', '/')] as const),
);

function legacy(name: string): string {
  const path = LEGACY.get(name);
  if (path === undefined) throw new Error(`theme.css takes no ${name} from the design system`);
  return path;
}

const decode = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

/** A colour token resolved to sRGB, plus the alpha it is painted at. */
function parse(value: string): { rgb: Rgb; alpha: number } {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(value);
  if (hex) {
    return {
      rgb: [hex[1], hex[2], hex[3]].map((part) => parseInt(part ?? '0', 16)) as Rgb,
      alpha: hex[4] === undefined ? 1 : parseInt(hex[4], 16) / 255,
    };
  }
  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(value);
  if (rgba) {
    return {
      rgb: [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])],
      alpha: Number(rgba[4]),
    };
  }
  throw new Error(`a palette holds a colour this test cannot read: ${value}`);
}

/** Composite a possibly translucent colour onto an opaque surface. */
function composite(colour: string, surface: string): Rgb {
  const front = parse(colour);
  const behind = parse(surface).rgb;
  return front.rgb.map(
    (channel, index) => channel * front.alpha + behind[index]! * (1 - front.alpha),
  ) as Rgb;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(decode) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: Rgb, background: Rgb): number {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

// ---------------------------------------------------------------------------
// The design system's tokens, in both themes.
// ---------------------------------------------------------------------------

const DS_SURFACES = ['surface/page', 'surface/default', 'surface/raised', 'surface/sunken'];
// Where coloured text and marks stand: the page, and paper, card and dialog.
const DS_TEXT_SURFACES = ['surface/page', 'surface/default'];
const DS_BODY_INKS = ['text/primary', 'text/secondary'];
const DS_STATUS_INKS = ['text/link', 'text/error', 'text/success', 'text/warning'];
const DS_MARKS = ['error/main', 'warning/main', 'success/main', 'info/main'];

/**
 * Pairs of design-system tokens below the threshold today. Each is recorded in
 * docs/ds-odstepstwa.md (O-08) and raised with the design system; it is not
 * corrected with a local colour. The test fails when one starts to pass, so
 * the entry is removed with the release that fixes it.
 */
const KNOWN_SHORTFALLS: ReadonlySet<string> = new Set([
  'light text/error on surface/page',
  'light text/success on surface/page',
  'light text/success on surface/default',
  'light text/warning on surface/page',
  'light border/strong on surface/page',
  'light warning/main on surface/page',
  'light warning/main on surface/default',
  'light text/error on surface/sunken',
  'light border/strong on surface/sunken',
  'dark text/error on surface/default',
  'dark primary/main on surface/default',
  'dark border/strong on surface/default',
]);

function dsRatio(theme: ThemeName, ink: string, surface: string): number {
  const background = ds(theme, surface);
  return contrast(composite(ds(theme, ink), background), parse(background).rgb);
}

/** Holds a pair to its threshold, or to staying a recorded shortfall. */
function expectDs(theme: ThemeName, ink: string, surface: string, threshold: number): void {
  const pair = `${theme} ${ink} on ${surface}`;
  const ratio = dsRatio(theme, ink, surface);
  if (KNOWN_SHORTFALLS.has(pair)) {
    expect(ratio, `${pair} now passes: remove it from KNOWN_SHORTFALLS and O-08`).toBeLessThan(
      threshold,
    );
  } else {
    expect(ratio, pair).toBeGreaterThanOrEqual(threshold);
  }
}

describe.each(['dark', 'light'] as const)("the design system's %s theme", (theme) => {
  it('Both themes are legible', () => {
    for (const surface of DS_SURFACES) {
      for (const ink of DS_BODY_INKS) {
        expectDs(theme, ink, surface, 4.5);
      }
    }
    for (const surface of DS_TEXT_SURFACES) {
      for (const ink of DS_STATUS_INKS) {
        expectDs(theme, ink, surface, 4.5);
      }
      expectDs(theme, 'border/strong', surface, 3);
      for (const mark of DS_MARKS) {
        expectDs(theme, mark, surface, 3);
      }
    }
  });

  it('The primary action is legible in both themes', () => {
    expectDs(theme, 'primary/contrastText', 'primary/main', 4.5);
  });

  it('records only shortfalls that exist', () => {
    const pairs = [...KNOWN_SHORTFALLS].filter((pair) => pair.startsWith(`${theme} `));
    for (const pair of pairs) {
      const [, ink, , surface] = pair.split(' ');
      expect(() => ds(theme, ink!), pair).not.toThrow();
      expect(() => ds(theme, surface!), pair).not.toThrow();
    }
  });
});

// ---------------------------------------------------------------------------
// theme.css: the same tokens under the old names, until the last page has moved.
// ---------------------------------------------------------------------------

const PANELS = ['--bg', '--panel', '--panel-2'];

it('No page brings its own colour: theme.css only renames tokens', () => {
  const values = [...css.matchAll(/^\s*--([\w-]+):\s*(.+);$/gm)]
    .filter(([, name = '']) => !/^(?:fs|sp|font)-/.test(name))
    .map(([, , value = '']) => value);

  expect(values.length).toBeGreaterThan(0);
  for (const value of values) expect(value).toMatch(/^var\(--ds-[\w-]+\)$/);
});

describe.each(['dark', 'light'] as const)('the pages not moved yet, %s theme', (theme) => {
  it('are legible on every panel', () => {
    for (const surface of PANELS) {
      for (const ink of ['--ink', '--ink-2', '--accent', '--bad']) {
        expectDs(theme, legacy(ink), legacy(surface), 4.5);
      }
      // A project past its end date is marked on the page and on a card only.
      if (surface !== '--panel-2') expectDs(theme, legacy('--warn'), legacy(surface), 4.5);
      expectDs(theme, legacy('--line-control'), legacy(surface), 3);
    }
  });

  it('The colours are shown in colour', () => {
    // A status written as a word in its colour, on the panel its field draws.
    for (const status of ['green', 'amber', 'red']) {
      expectDs(theme, legacy(`--status-${status}-text`), legacy('--panel'), 4.5);
      expectDs(theme, legacy(`--status-${status}`), legacy('--panel'), 3);
    }
  });
});
