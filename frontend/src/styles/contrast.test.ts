/**
 * Both themes have to stay legible.
 *
 * Two palettes are audited. The design system's tokens, read from the vendored
 * psei-ds package for both themes, are what every page moves to. theme.css,
 * the application's original palette, still styles the pages that have not
 * moved, now on the design system's page background; it is audited as before
 * until it is removed.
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

function tokensFor(theme: ThemeName): Tokens {
  const block = new RegExp(`html\\[data-ds-theme='${theme}'\\]\\s*\\{([\\s\\S]*?)\\n\\}`).exec(css);
  const body = block?.[1];
  if (body === undefined) {
    throw new Error(`theme.css declares no block for the ${theme} theme`);
  }
  const tokens: Tokens = new Map();
  for (const line of body.split('\n')) {
    const declaration = /^\s*(--[\w-]+):\s*(.+);\s*$/.exec(line);
    if (declaration?.[1] !== undefined && declaration[2] !== undefined) {
      // A token taken over from the design system resolves to its value there.
      const value = declaration[2].trim();
      const reference = /^var\((--ds-[\w-]+)\)$/.exec(value)?.[1];
      tokens.set(
        declaration[1],
        reference === undefined
          ? value
          : ds(theme, reference.slice('--ds-'.length).replaceAll('-', '/')),
      );
    }
  }
  return tokens;
}

function token(tokens: Tokens, name: string): string {
  const value = tokens.get(name);
  if (value === undefined) {
    throw new Error(`theme.css declares no ${name} in this theme`);
  }
  return value;
}

const encode = (channel: number): number =>
  channel <= 0.0031308 ? 12.92 * channel : 1.055 * Math.pow(channel, 1 / 2.4) - 0.055;

function oklabToRgb(lightness: number, a: number, b: number): Rgb {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear: Rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((value) => encode(Math.min(1, Math.max(0, value))) * 255) as Rgb;
}

function oklchToRgb(lightness: number, chroma: number, hue: number): Rgb {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  return oklabToRgb(lightness, a, b);
}

const decode = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

function rgbToOklab(rgb: Rgb): [number, number, number] {
  const [r, g, b] = rgb.map(decode) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/**
 * `color-mix(in oklch, front share%, behind)` for opaque colours.
 *
 * Mixed in Oklab, the Cartesian form of the same space, rather than in polar
 * OKLCh: the surfaces are near-grey, so their hue is all but undefined and a
 * polar mix would swing on it. At a tint of 10-12% the two differ by far less
 * than the margin the ink keeps on the result.
 */
function mix(front: string, share: number, behind: string): Rgb {
  const one = rgbToOklab(parse(front).rgb);
  const two = rgbToOklab(parse(behind).rgb);
  const [l, a, b] = one.map((value, index) => value * share + two[index]! * (1 - share));
  return oklabToRgb(l!, a!, b!);
}

/** A colour token resolved to sRGB, plus the alpha it is painted at. */
function parse(value: string): { rgb: Rgb; alpha: number } {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(value);
  if (hex) {
    return {
      rgb: [hex[1], hex[2], hex[3]].map((part) => parseInt(part ?? '0', 16)) as Rgb,
      alpha: hex[4] === undefined ? 1 : parseInt(hex[4], 16) / 255,
    };
  }
  const oklch = /^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/.exec(value);
  if (oklch) {
    return {
      rgb: oklchToRgb(Number(oklch[1]), Number(oklch[2]), Number(oklch[3])),
      alpha: oklch[4] === undefined ? 1 : Number(oklch[4]),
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
  'dark text/error on surface/default',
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
// theme.css, the original palette, until the last page has moved.
// ---------------------------------------------------------------------------

const INKS = ['--ink', '--ink-2', '--ink-3', '--good', '--warn', '--bad', '--accent'];
const SURFACES = ['--bg', '--panel', '--panel-2'];
const STATUSES = ['--status-green', '--status-amber', '--status-red'];
const PDCA_MARKS = ['--pdca-ring', '--pdca-done'];
const PAIRINGS = SURFACES.flatMap((surface) => INKS.map((ink) => [ink, surface] as const));

describe.each(['dark', 'light'] as const)('the original palette, %s theme', (theme) => {
  const tokens = tokensFor(theme);

  it.each(PAIRINGS)('renders %s on %s at 4.5:1 or better', (ink, surface) => {
    const background = token(tokens, surface);

    const ratio = contrast(composite(token(tokens, ink), background), parse(background).rgb);

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it.each(SURFACES)('draws control boundaries on %s at 3:1 or better', (surface) => {
    const background = token(tokens, surface);

    const ratio = contrast(
      composite(token(tokens, '--line-control'), background),
      parse(background).rgb,
    );

    expect(ratio).toBeGreaterThanOrEqual(3);
  });

  it.each(STATUSES)('shows the %s status mark on every surface at 3:1 or better', (status) => {
    for (const surface of SURFACES) {
      const background = token(tokens, surface);

      const ratio = contrast(composite(token(tokens, status), background), parse(background).rgb);

      expect(ratio, surface).toBeGreaterThanOrEqual(3);
    }
  });

  it('shows the grey --status-none badge on every surface at 3:1 or better', () => {
    for (const surface of SURFACES) {
      const background = token(tokens, surface);

      const ratio = contrast(
        composite(token(tokens, '--status-none'), background),
        parse(background).rgb,
      );

      expect(ratio, surface).toBeGreaterThanOrEqual(3);
    }
  });

  it.each(PDCA_MARKS)('draws the %s PDCA mark on every surface at 3:1 or better', (mark) => {
    for (const surface of SURFACES) {
      const background = token(tokens, surface);

      const ratio = contrast(composite(token(tokens, mark), background), parse(background).rgb);

      expect(ratio, surface).toBeGreaterThanOrEqual(3);
    }
  });

  // Scenario: The badge is legible in both themes (metric-values). A tile is
  // drawn on --panel; its badge is the status colour's tint over that, with
  // text and a border in the status colour.
  it.each([...STATUSES, '--status-none'])('keeps the %s badge legible on its tint', (status) => {
    const panel = token(tokens, '--panel');
    const tint = composite(token(tokens, `${status}-tint`), panel);
    const tintColour = `#${tint.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

    const text = contrast(composite(token(tokens, status), tintColour), tint);
    const border = contrast(composite(token(tokens, status), panel), parse(panel).rgb);

    expect(text, 'text on the tint').toBeGreaterThanOrEqual(4.5);
    expect(border, 'border on the tile').toBeGreaterThanOrEqual(3);
  });

  it('keeps text on the solid accent readable', () => {
    const ratio = contrast(
      parse(token(tokens, '--on-accent-solid')).rgb,
      parse(token(tokens, '--accent-solid')).rgb,
    );

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

it.each(['dark', 'light'] as const)('keeps an action legible on its hover tint (%s)', (theme) => {
  const tokens = tokensFor(theme);
  const share = Number(/^([\d.]+)%$/.exec(token(tokens, '--tint'))?.[1]) / 100;
  const tinted = mix(token(tokens, '--accent'), share, token(tokens, '--panel'));

  const ratio = contrast(parse(token(tokens, '--ink')).rgb, tinted);

  expect(share).toBeGreaterThan(0);
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});

it.each(['dark', 'light'] as const)('The colours are shown in colour (%s)', (theme) => {
  // The recording view's status list writes Green, Amber and Red as text in
  // their status colour, so here they are held to the text threshold.
  const tokens = tokensFor(theme);
  for (const status of STATUSES) {
    for (const surface of SURFACES) {
      const background = token(tokens, surface);

      const ratio = contrast(composite(token(tokens, status), background), parse(background).rgb);

      expect(ratio, `${status} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});
