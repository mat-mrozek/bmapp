/**
 * The interface draws its colours, type sizes and spacing from the PSEI design
 * system (appearance, adopt-psei-design-system design decision 3).
 *
 * Every stylesheet and component under src/ is read from disk, as
 * contrast.test.ts reads the palettes, so a page that writes its own colour or
 * size fails here instead of quietly drifting from the design system. The one
 * place a value may be written is src/ds/, where each one is a recorded
 * deviation (docs/ds-odstepstwa.md); the vendored package is outside src/.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(process.cwd(), 'src');

/** Where values are allowed: the deviations, and the tests' own fixtures. */
const EXEMPT = [/^ds\//, /^test\//, /\.test\.tsx?$/];

/**
 * Literal values in the pages that have not moved to the design system yet,
 * counted per file. A page's redesign takes its file out of this list; nothing
 * is ever added to it, and a count only goes down. The test fails when a count
 * no longer matches, so the list stays exact.
 */
const LEGACY: Readonly<Record<string, number>> = {
  'components/AccountControl.module.css': 3,
  'components/AppHeader.module.css': 6,
  'components/HeaderToggle.module.css': 1,
  'components/Modal.module.css': 1,
  // The language toggle's flags: pictures of flags, not interface colours.
  'components/flags.tsx': 7,
  'features/auth/DevLoginDialog.module.css': 2,
  'features/board/MetricDetail.tsx': 2,
  'features/board/board.module.css': 3,
  'features/board/items/items.module.css': 6,
  'features/board/pulse/PulseTrend.tsx': 3,
  'features/board/pulse/pulse.module.css': 2,
  'features/dashboard/DashboardPage.module.css': 7,
  'features/dashboard/DeclarationsBand.module.css': 7,
  'features/dashboard/ItemsTile.module.css': 12,
  'features/dashboard/MeetingsTile.module.css': 5,
  'features/dashboard/TeamsPanel.module.css': 5,
  'features/meetings/meetings.module.css': 1,
  'features/metrics/CreateMetricDialog.module.css': 1,
  'features/projectsAndProducts/DetailPage.module.css': 1,
  'features/projectsAndProducts/ProjectsAndProductsPage.module.css': 1,
  'features/teams/teams.module.css': 4,
  'styles/controls.module.css': 4,
  'styles/theme.css': 66,
};

function filesUnder(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

const FILES = filesUnder(SRC)
  .map((path) => relative(SRC, path).split('\\').join('/'))
  .filter((file) => /\.(css|tsx?)$/.test(file))
  .filter((file) => !EXEMPT.some((pattern) => pattern.test(file)))
  .sort();

const COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/i;
/** A length other than zero: 0px and 0 are not a size of anybody's own. */
const LENGTH = /(?<![\w.-])(?:\d*\.)?\d*[1-9]\d*(?:\.\d+)?(?:px|rem|em|pt)\b/;
const SIZE_PROPERTIES =
  /^(?:font-size|font|margin(?:-[a-z-]+)?|padding(?:-[a-z-]+)?|(?:row-|column-)?gap)$/;

/** Each declaration of a stylesheet that writes a colour, or a type size or spacing, as a value. */
function cssLiterals(source: string): string[] {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g)]
    .filter(([, property = '', value = '']) =>
      COLOUR.test(value) ? true : SIZE_PROPERTIES.test(property) && LENGTH.test(value),
    )
    .map(([declaration]) => declaration.trim());
}

/** Colour strings, and type sizes or spacing in a style or sx object, in a component. */
function codeLiterals(source: string): string[] {
  const colours = source.match(/['"`](?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|oklch)\()/gi) ?? [];
  const sizes =
    source.match(
      /\b(?:fontSize|margin\w*|padding\w*|gap|rowGap|columnGap)\s*:\s*['"`]?(?:\d*\.)?\d*[1-9]/g,
    ) ?? [];
  return [...colours, ...sizes];
}

function literalsIn(file: string): string[] {
  const source = readFileSync(join(SRC, file), 'utf8');
  return file.endsWith('.css') ? cssLiterals(source) : codeLiterals(source);
}

describe('the design system is the one source of colour and size', () => {
  it('No page brings its own colour or size', () => {
    const offenders = FILES.filter((file) => !(file in LEGACY)).flatMap((file) =>
      literalsIn(file).map((literal) => `${file}: ${literal}`),
    );

    expect(offenders).toEqual([]);
  });

  it('counts the legacy pages exactly, so the list only shrinks', () => {
    const counted = Object.fromEntries(
      Object.keys(LEGACY).map((file) => [
        file,
        FILES.includes(file) ? literalsIn(file).length : 'missing',
      ]),
    );

    expect(counted).toEqual(LEGACY);
  });

  it('finds what it is looking for', () => {
    expect(cssLiterals('.a { color: #fff; padding: 8px 0; gap: var(--ds-spacing-2); }')).toEqual([
      'color: #fff;',
      'padding: 8px 0;',
    ]);
    expect(
      cssLiterals('.a { margin: 0; background: color-mix(in oklch, var(--x) 8%, var(--y)); }'),
    ).toEqual([]);
    expect(codeLiterals("sx={{ color: '#1760af', p: 2, fontSize: 14, margin: 0 }}")).toHaveLength(
      2,
    );
  });
});

describe('navigation is a link', () => {
  it('No page draws a link as a button', () => {
    // A react-router <Link> only leads somewhere, so it never wears a button's
    // class. Read from the components' source: a rendered page shows only
    // the links its fixture happens to reach.
    const offenders = FILES.filter((file) => file.endsWith('.tsx')).flatMap((file) =>
      [...readFileSync(join(SRC, file), 'utf8').matchAll(/<Link\b[^>]*?className=\{([^}]*)\}/g)]
        .filter((match) => /controls\.(button|default)\b/.test(match[1] ?? ''))
        .map((match) => `${file}: ${match[1]}`),
    );

    expect(offenders).toEqual([]);
  });
});
