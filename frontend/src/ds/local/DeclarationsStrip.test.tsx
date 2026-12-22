/**
 * Scenarios of "The dashboard shows the company declarations" in
 * specs/dashboard/spec.md: the strip on every page and the window it opens.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithLanguage } from '../../test/render';
import { changeLanguage } from '../../i18n';
import { en } from '../../i18n/en';
import { pl } from '../../i18n/pl';
import { dashboardSummary } from '../../features/dashboard/dashboardFixture';
import { DeclarationsStrip } from './DeclarationsStrip';

const { declarations } = dashboardSummary();
const strip = () => screen.getByTestId('declarations-strip');

afterEach(async () => {
  await changeLanguage('en');
});

describe('the declarations strip', () => {
  it('The declarations are displayed', async () => {
    await renderWithLanguage(<DeclarationsStrip declarations={declarations} />, 'en');

    expect(strip()).toHaveTextContent(
      [
        'MissionWe are here to change the energy sector for the better',
        'VisionWe create solutions for the energy sector of the future',
        'ValuesEffectiveness · Innovation · Passion · Collaboration',
        '2030 goalsTTM ≤ 3 months · NPS 50+ · eNPS 35+',
      ].join(''),
    );
  });

  it("The declarations are the company's", async () => {
    await renderWithLanguage(<DeclarationsStrip declarations={declarations} />, 'pl');

    for (const part of [
      'MisjaJesteśmy po to, aby zmieniać energetykę na lepsze',
      'WizjaTworzymy rozwiązania dla energetyki przyszłości',
      'WartościSkuteczność · Innowacyjność · Pasja · Współdziałanie',
      'Cele 2030TTM ≤ 3 miesiące · NPS 50+ · eNPS 35+',
    ]) {
      expect(strip()).toHaveTextContent(part);
    }
  });

  it('The declarations are translated', async () => {
    await renderWithLanguage(<DeclarationsStrip declarations={declarations} />, 'en');

    expect(strip()).toHaveTextContent(
      'MissionWe are here to change the energy sector for the better',
    );
    expect(strip()).toHaveTextContent('ValuesEffectiveness · Innovation · Passion · Collaboration');
    expect(strip()).toHaveTextContent('2030 goals');
  });

  it('The declarations follow a language change', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await renderWithLanguage(<DeclarationsStrip declarations={declarations} />, 'en');

    await changeLanguage('pl');

    await waitFor(() => expect(strip()).toHaveTextContent('MisjaJesteśmy po to'));
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('The window shows the declarations in full', async () => {
    await renderWithLanguage(<DeclarationsStrip declarations={declarations} />, 'pl');

    await userEvent.click(strip());

    const window = screen.getByRole('dialog', { name: pl.strip.windowTitle });
    const headings = within(window)
      .getAllByRole('term')
      .map((node) => node.textContent);
    expect(headings).toEqual(['Misja', 'Wizja', 'Nasze wartości', 'Cele do 2030 roku']);
    expect(
      within(window)
        .getAllByRole('definition')
        .map((node) => node.textContent),
    ).toEqual([
      'Jesteśmy po to, aby zmieniać energetykę na lepsze',
      'Tworzymy rozwiązania dla energetyki przyszłości',
      'Skuteczność · Innowacyjność · Pasja · Współdziałanie',
      'TTM ≤ 3 miesiące · NPS 50+ · eNPS 35+',
    ]);

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(strip()).toHaveFocus();
  });

  it('closes the window with its close button', async () => {
    await renderWithLanguage(<DeclarationsStrip declarations={declarations} />, 'en');
    await userEvent.click(strip());

    await userEvent.click(screen.getByRole('button', { name: en.strip.close }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('keeps its place and shows nothing before the declarations arrive', async () => {
    await renderWithLanguage(<DeclarationsStrip declarations={undefined} />, 'en');

    expect(strip()).toBeDisabled();
    expect(strip()).toHaveTextContent('');
  });
});
