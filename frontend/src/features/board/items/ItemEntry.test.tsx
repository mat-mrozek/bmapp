/**
 * An entry on the board's lists. Scenario "The overdue mark
 * and the stage are not colour alone" of "The board shows the active problems
 * and tasks" in specs/problems-and-tasks/spec.md.
 */
import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithLanguage } from '../../../test/render';
import { en } from '../../../i18n/en';
import { pl } from '../../../i18n/pl';
import type { ProblemRead, TaskRead } from '../../../api/items';
import { ItemEntry } from './ItemEntry';
import { MEMBER, task } from '../boardFixture';

function renderEntries(items: (ProblemRead | TaskRead)[], language: 'en' | 'pl' = 'en') {
  return renderWithLanguage(
    <ul>
      {items.map((item) => (
        <ItemEntry key={item.id} item={item} meetingId={undefined} onStage={() => {}} />
      ))}
    </ul>,
    language,
  );
}

describe('an entry on the lists', () => {
  it('The overdue mark and the stage are not colour alone', async () => {
    await renderEntries([
      task({
        id: 'late',
        summary: 'Late one',
        due_on: '2026-10-09',
        overdue: true,
        responsible: {
          employee_id: 'emp-bartek',
          email: MEMBER,
          display_name: 'Bartek Wiśniewski',
        },
      }),
      task({ id: 'doing', summary: 'Doing one', due_on: '2026-10-20', stage: 'do' }),
    ]);

    const [late, doing] = screen.getAllByRole('listitem');
    expect(late).toHaveTextContent('due 09.10');
    expect(within(late!).getByText(en.items.overdue)).toBeInTheDocument();
    expect(late).toHaveTextContent('Bartek Wiśniewski');
    expect(late).not.toHaveTextContent(MEMBER);
    expect(doing).toHaveTextContent('due 20.10');
    expect(doing).not.toHaveTextContent(/overdue/i);
    expect(within(doing!).getByText(en.pdca.do)).toBeInTheDocument();
    // An icon beside the word, and the stage is no control.
    expect(doing!.querySelector('[data-stage="do"] svg')).toHaveAttribute('aria-hidden', 'true');
    expect(within(doing!).getAllByRole('button')).toHaveLength(1);
  });

  it('says it in Polish too', async () => {
    await renderEntries([task({ due_on: '2026-10-09', overdue: true, stage: 'check' })], 'pl');

    const entry = screen.getByRole('listitem');
    expect(entry).toHaveTextContent('termin 09.10');
    expect(within(entry).getByText(pl.items.overdue)).toBeInTheDocument();
    expect(entry).toHaveTextContent(pl.items.noResponsible);
    expect(within(entry).getByText(pl.pdca.check)).toBeInTheDocument();
  });
});
