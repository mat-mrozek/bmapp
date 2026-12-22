/**
 * A meeting's pulse check as presented to a room (Figma 74:4502): who
 * answered, the average with its status and change, the distribution, the
 * trend and the answers. Who may read the answers is decided by the server
 * alone: `answers` is null when the viewer may not. No answer form here.
 */
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';
import TrendingFlatRoundedIcon from '@mui/icons-material/TrendingFlatRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import { PULSE_RATINGS, type PulseResults } from '../../../api/pulse';
import { DataTable } from '../../../ds/local/DataTable';
import { StatusChip } from '../../../ds/local/StatusChip';
import { chartColour } from '../../../ds/local/statusLook';
import { useFormat } from '../../../i18n/format';
import { useShortDates } from '../../../i18n/shortDates';
import { Notice } from '../Notice';
import { PulseTrend } from './PulseTrend';
import { RATING_STATUS, ratingCaption } from './rating';

const ROW = { display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-spacing-6)' } as const;

export function PulseResultsView({
  results,
  hideNames,
}: {
  results: PulseResults;
  hideNames: boolean;
}) {
  const { t } = useTranslation();
  const { answers } = results;
  return (
    <>
      <Box sx={ROW}>
        <Answered results={results} hideNames={hideNames} />
        <Average results={results} />
        <Distribution results={results} />
      </Box>
      {results.answered === 0 ? (
        <Notice>{t('pulse.empty')}</Notice>
      ) : (
        <Box sx={ROW}>
          <Card title={t('pulse.trendTitle')} basis="1 1 480px">
            <PulseTrend points={results.trend} />
          </Card>
          {answers !== null && (
            <Card title={t('pulse.answersHeading')} basis="2.3 1 720px">
              {(headingId) => (
                <DataTable
                  labelledBy={headingId}
                  size="medium"
                  columns={[
                    { header: t('pulse.colPerson'), width: '14%' },
                    { header: t('presentation.ratingColumn'), width: '14%' },
                    { header: t('pulse.colPositive'), width: '24%' },
                    { header: t('pulse.colNegative'), width: '24%' },
                    { header: t('pulse.colBetter'), width: '24%' },
                  ]}
                  rows={answers.map((answer, index) => ({
                    key: answer.employee_id,
                    cells: [
                      <Box
                        key="person"
                        component="span"
                        sx={{ fontWeight: 'var(--ds-fontWeight-semiBold)' }}
                      >
                        {hideNames ? t('pulse.person', { n: index + 1 }) : answer.display_name}
                      </Box>,
                      <StatusChip
                        key="rating"
                        status={answer.status}
                        label={ratingCaption(t, answer.rating)}
                      />,
                      answer.positive || '—',
                      answer.negative || '—',
                      answer.better || '—',
                    ],
                  }))}
                />
              )}
            </Card>
          )}
        </Box>
      )}
    </>
  );
}

function Card({
  title,
  aside,
  basis = '1 1 360px',
  figure = false,
  children,
}: {
  title: string;
  aside?: ReactNode;
  basis?: string;
  /** A card about one figure: its title steps back behind it. */
  figure?: boolean;
  children: ReactNode | ((headingId: string) => ReactNode);
}) {
  const headingId = useId();
  return (
    <Paper component="section" aria-labelledby={headingId} sx={{ flex: basis, minWidth: 0 }}>
      <Box
        sx={{
          p: 'var(--ds-spacing-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-spacing-3)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography
            id={headingId}
            component="h2"
            variant={figure ? 'h4' : 'h3'}
            sx={{ color: figure ? 'var(--ds-text-secondary)' : 'var(--ds-text-primary)' }}
          >
            {title}
          </Typography>
          {aside}
        </Box>
        {typeof children === 'function' ? children(headingId) : children}
      </Box>
    </Paper>
  );
}

const FACT = { display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-1)' } as const;

function Answered({ results, hideNames }: { results: PulseResults; hideNames: boolean }) {
  const { t } = useTranslation();
  const { answered, members, missing, missing_count: count } = results;
  return (
    <Card title={t('pulse.answeredLabel')} figure>
      <Typography variant="display">{t('pulse.answeredOf', { answered, members })}</Typography>
      <Typography component="div" sx={FACT}>
        {count === 0 ? (
          <>
            <CheckCircleRoundedIcon
              aria-hidden
              fontSize="small"
              sx={{ color: 'var(--ds-success-main)' }}
            />
            {t('pulse.everyone')}
          </>
        ) : hideNames || missing === null ? (
          t('pulse.missingCount', { count })
        ) : (
          t('pulse.missing', { names: missing.map((member) => member.display_name).join(', ') })
        )}
      </Typography>
    </Card>
  );
}

function Average({ results }: { results: PulseResults }) {
  const { t } = useTranslation();
  const format = useFormat();
  const dates = useShortDates();
  const { average, change, previous, status } = results;
  const direction =
    change === null || Number(change) === 0 ? 'flat' : change.startsWith('-') ? 'down' : 'up';
  const Icon = {
    up: TrendingUpRoundedIcon,
    down: TrendingDownRoundedIcon,
    flat: TrendingFlatRoundedIcon,
  }[direction];
  return (
    <Card
      title={t('presentation.averageLabel')}
      figure
      aside={average !== null && <StatusChip status={status} size="medium" />}
    >
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 'var(--ds-spacing-2)' }}>
        <Typography variant="display">{format.metricValue(average, 2, '')}</Typography>
        {average !== null && (
          <Typography sx={{ color: 'var(--ds-text-secondary)' }}>
            {t('presentation.outOfFive')}
          </Typography>
        )}
      </Box>
      <Typography component="div" sx={FACT}>
        {average === null ? (
          t('pulse.gaugeNoData')
        ) : change !== null && previous !== null ? (
          <>
            <Icon aria-hidden fontSize="small" sx={{ color: 'var(--ds-text-secondary)' }} />
            {t('pulse.change', {
              change: `${direction === 'up' ? '+' : direction === 'down' ? '−' : ''}${format.metricValue(change.replace('-', ''), 2, '')}`,
              date: dates.dayMonth(previous.date),
            })}
          </>
        ) : null}
      </Typography>
    </Card>
  );
}

function Distribution({ results }: { results: PulseResults }) {
  const { t } = useTranslation();
  const format = useFormat();
  const most = Math.max(1, ...PULSE_RATINGS.map((rating) => results.distribution[rating]));
  return (
    <Card title={t('pulse.distributionTitle')} figure>
      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--ds-spacing-3)',
        }}
      >
        {PULSE_RATINGS.map((rating) => {
          const count = results.distribution[rating];
          return (
            <Box
              component="li"
              key={rating}
              sx={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-3)' }}
            >
              <Typography component="span" variant="bodyCompact" sx={{ width: 136, flexShrink: 0 }}>
                {ratingCaption(t, rating)}
              </Typography>
              <Box
                aria-hidden
                sx={{
                  flex: 1,
                  height: 'var(--ds-spacing-3)',
                  borderRadius: 'var(--ds-borderRadius-full)',
                  backgroundColor: 'var(--ds-surface-sunken)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${(count / most) * 100}%`,
                    height: '100%',
                    borderRadius: 'inherit',
                    backgroundColor: chartColour(RATING_STATUS[rating]),
                  }}
                />
              </Box>
              <Typography component="span" variant="subtitle2">
                {format.number(count)}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
