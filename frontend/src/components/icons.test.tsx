/** The icons are pictures only: present, drawn in the text colour, never announced. */
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import * as icons from './icons';

const glyphs = icons;

describe.each(Object.entries(glyphs))('%s', (_, Icon) => {
  it('renders an svg hidden from the accessibility tree', () => {
    const { container } = render(<Icon />);
    const svg = container.querySelector('svg');

    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).toHaveAttribute('stroke', 'currentColor');
  });
});
