import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

/** Tiles on their way: two rows in the places the groups will take. */
export function TilesSkeleton() {
  const { t } = useTranslation();
  return (
    <Box
      aria-busy="true"
      sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-spacing-6)' }}
    >
      <span className="visually-hidden" role="status">
        {t('board.loading')}
      </span>
      {[0, 1].map((row) => (
        <Box key={row}>
          <Skeleton variant="text" width="20%" />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))',
              gap: 'var(--ds-spacing-4)',
            }}
          >
            {[0, 1, 2].map((tile) => (
              <Skeleton key={tile} variant="rounded" height="calc(var(--ds-spacing-14) * 4)" />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/** The page before the team is known: its title, its tabs and its tiles. */
export function BoardSkeleton() {
  return (
    <>
      <Box>
        <Skeleton variant="text" width="25%" height="var(--ds-spacing-10)" />
        <Skeleton variant="text" width="35%" />
      </Box>
      <Skeleton variant="rounded" height="var(--ds-size-control-mediumRaised)" />
      <TilesSkeleton />
    </>
  );
}
