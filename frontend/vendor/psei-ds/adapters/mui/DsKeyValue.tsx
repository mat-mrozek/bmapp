/**
 * PSEI Design System – keyValueRow 0.14.0: wiersze klucz–wartość w podsumowaniach i szczegółach rekordu.
 * Lista definicji (dl / dt / dd), dzięki czemu czytnik ekranu odczytuje parę klucz–wartość.
 * Klucz labelLarge text/secondary po lewej, wartość labelLargeStrong text/primary do prawej; długie wartości się zawijają.
 * Linia border/subtle nad każdym wierszem oprócz pierwszego. Pusta wartość → „Brak” w text/tertiary (muted).
 * Tylko do odczytu: edycja przez link „Edytuj” w nagłówku sekcji. Składaj w Paper level0 (Card).
 *
 *   <DsKeyValueList>
 *     <DsKeyValueRow label="Stacja" value="Mościska 400 kV" />
 *     <DsKeyValueRow label="Uwagi" value={null} />   // „Brak”
 *   </DsKeyValueList>
 */
import { type ReactNode } from 'react';
import Box from '@mui/material/Box';

const v = (name: string) => `var(--ds-${name})`;

export function DsKeyValueList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Box component="dl" className={['DsKeyValueList-root', className].filter(Boolean).join(' ')} sx={{ m: 0, p: 0 }}>
      {children}
    </Box>
  );
}

export interface DsKeyValueRowProps {
  label: ReactNode;
  /** null / undefined / '' → „Brak” w text/tertiary. */
  value?: ReactNode;
  /** Tekst pustej wartości. */
  emptyText?: string;
}

export function DsKeyValueRow({ label, value, emptyText = 'Brak' }: DsKeyValueRowProps) {
  const muted = value === null || value === undefined || value === '';
  return (
    <Box
      className={['DsKeyValueRow-root', muted && 'DsKeyValueRow-muted'].filter(Boolean).join(' ')}
      sx={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: v('spacing-4'),
        py: '10px',  // 10 + 20 + 10 = 40 jak w Figmie (padding 10 nie ma tokenu, zgłoszone)
        fontFamily: v('fontFamily'), fontSize: v('typographySize-labelLarge'), letterSpacing: v('letterSpacing-xs'), lineHeight: 1.4,
        '& + &': { borderTop: `${v('borderWidth-sm')} solid ${v('border-subtle')}` },
      }}
    >
      <Box component="dt" sx={{ m: 0, flex: '0 0 auto', maxWidth: '50%', color: v('text-secondary'), fontWeight: v('fontWeight-medium') }}>{label}</Box>
      <Box component="dd" sx={{ m: 0, flex: '1 1 0', minWidth: 0, textAlign: 'right', overflowWrap: 'anywhere', color: v(muted ? 'text-tertiary' : 'text-primary'), fontWeight: v('fontWeight-semiBold') }}>
        {muted ? emptyText : value}
      </Box>
    </Box>
  );
}

export default DsKeyValueList;
