/**
 * "My teams": one row per team the viewer belongs to, in the order of their
 * next meeting, each leading to its board (Figma: teamSummaryRow 118:7527).
 */
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import type { DashboardTeam } from '../../api/dashboard';
import { useHere } from '../../components/origin';
import { Section } from '../../ds/local/SectionHeader';
import { TeamSummaryRow } from '../../ds/local/TeamSummaryRow';
import { useShortDates } from '../../i18n/shortDates';

export function MyTeams({ teams }: { teams: DashboardTeam[] }) {
  const { t } = useTranslation();
  const here = useHere('dashboard');
  const dates = useShortDates();

  return (
    <Section id="my-teams-heading" title={t('teamRows.heading')}>
      <Paper>
        <Box
          sx={{
            p: 'var(--ds-spacing-6)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-spacing-6)',
          }}
        >
          {teams.map((team) => {
            const board = `/teams/${encodeURIComponent(team.id)}`;
            const meta = [
              t(`teamRows.role_${team.role}`),
              t('teamRows.members', { count: team.members }),
              team.schedule
                ? t(`teamRows.schedule_${team.schedule.weekday}` as 'teamRows.schedule_1', {
                    time: dates.time(team.schedule.start_time),
                  })
                : t('teamRows.noSchedule'),
            ].join(' · ');
            return (
              <TeamSummaryRow
                key={team.id}
                team={team.name}
                meta={meta}
                stats={t('teamRows.stats')}
                activeValue={team.items.not_started + team.items.in_progress}
                activeLabel={t('teamRows.active', {
                  notStarted: team.items.not_started,
                  inProgress: team.items.in_progress,
                })}
                overdueValue={team.items.overdue}
                overdueLabel={t('teamRows.overdue')}
                closedValue={team.items.closed}
                closedLabel={t('teamRows.closed')}
                closedAriaLabel={t('teamRows.closedLabel', {
                  team: team.name,
                  count: team.items.closed,
                })}
                to={board}
                closedTo={`${board}?view=archived`}
                state={here}
              />
            );
          })}
        </Box>
      </Paper>
    </Section>
  );
}
