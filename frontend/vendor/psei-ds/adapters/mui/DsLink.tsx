/**
 * PSEI Design System – link 0.14.1: samodzielny odnośnik nawigacyjny (komponent `link` z Figmy).
 * typography/button/small (12 px SemiBold, jak button small), kolor {style}/main, hover {style}/solid/hover, bez podkreślenia;
 * iconStart 20, iconEnd 16, odstęp spacing/1, wysokość 20; disabled = krycie opacity/36; loading = obracająca się ikona zamiast etykiety.
 * Link w treści akapitu (podkreślony, text/link) i tableLink to zwykły MUI <Link> — nie ten komponent.
 *
 *   <DsLink href="/raporty" iconEnd={<ChevronRightRoundedIcon />}>Zobacz szczegóły</DsLink>
 *   <DsLink href="https://pse.pl" external>Dokumentacja</DsLink>          // open_in_new + nowa karta
 *   <DsLink href="/konto/usun" dsStyle="error">Usuń konto</DsLink>
 *   <DsLink href="/" iconStart={<HomeRoundedIcon />} aria-label="Strona główna" />   // label=off
 * Z routerem: <DsLink component={RouterLink} to="/raporty">…</DsLink>.
 */
import { type ElementType, type ReactNode } from 'react';
import Link, { type LinkProps } from '@mui/material/Link';
import SvgIcon from '@mui/material/SvgIcon';
import { visuallyHidden } from '@mui/utils';

export type DsLinkStyle = 'primary' | 'dark' | 'inverse' | 'error' | 'success' | 'info' | 'warning';

// ic:round-open-in-new, ic:round-rotate-right (Material Icons Rounded)
const OpenInNew = () => (
  <SvgIcon><path d="M18 19H6c-.55 0-1-.45-1-1V6c0-.55.45-1 1-1h5c.55 0 1-.45 1-1s-.45-1-1-1H5c-1.11 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-6c0-.55-.45-1-1-1s-1 .45-1 1v5c0 .55-.45 1-1 1zM14 4c0 .55.45 1 1 1h2.59l-9.13 9.13c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0L19 6.41V9c0 .55.45 1 1 1s1-.45 1-1V4c0-.55-.45-1-1-1h-5c-.55 0-1 .45-1 1z" /></SvgIcon>
);
const RotateRight = () => (
  <SvgIcon><path d="M14.83 4.83 12.7 2.7c-.62-.62-1.7-.18-1.7.71v.66C7.06 4.56 4 7.92 4 12c0 3.64 2.43 6.71 5.77 7.68.62.18 1.23-.32 1.23-.96v-.03c0-.43-.27-.82-.68-.94C7.71 17.03 6 14.71 6 12c0-2.97 2.16-5.43 5-5.91v1.53c0 .89 1.07 1.33 1.7.71l2.13-2.08c.4-.38.4-1.02 0-1.42zm4.84 4.93c-.16-.55-.38-1.08-.66-1.59-.31-.57-1.1-.66-1.56-.2l-.01.01c-.31.31-.38.78-.17 1.16.2.37.36.76.48 1.16.12.42.51.7.94.7h.02c.65 0 1.15-.62.96-1.24zM13 18.68v.02c0 .65.62 1.14 1.24.96.55-.16 1.08-.38 1.59-.66.57-.31.66-1.1.2-1.56l-.02-.02c-.31-.31-.78-.38-1.16-.17-.37.21-.76.37-1.16.49-.41.12-.69.51-.69.94zm4.44-2.65c.46.46 1.25.37 1.56-.2.28-.51.5-1.04.67-1.59.18-.62-.31-1.24-.96-1.24h-.02c-.44 0-.82.28-.94.7-.12.4-.28.79-.48 1.17-.21.38-.13.86.17 1.16z" /></SvgIcon>
);

export type DsLinkProps<C extends ElementType = 'a'> = Omit<LinkProps<C>, 'color' | 'underline' | 'variant'> & {
  component?: C;
  dsStyle?: DsLinkStyle;
  /** Ikona przed tekstem (20 px). Bez dzieci = wariant icon-only: podaj aria-label. */
  iconStart?: ReactNode;
  /** Ikona za tekstem (16 px), np. chevron_right / arrow_forward. */
  iconEnd?: ReactNode;
  /** Link zewnętrzny: ikona open_in_new, nowa karta, rel="noopener noreferrer". */
  external?: boolean;
  disabled?: boolean;
  loading?: boolean;
};

export function DsLink<C extends ElementType = 'a'>({ dsStyle = 'primary', iconStart, iconEnd, external, disabled, loading, children, className, ...rest }: DsLinkProps<C>) {
  const end = iconEnd ?? (external ? <OpenInNew /> : null);
  return (
    <Link
      {...(rest as LinkProps)}
      underline="none"
      className={['DsLink-root', `DsLink-${dsStyle}`, disabled && 'Mui-disabled', loading && 'DsLink-loading', className].filter(Boolean).join(' ')}
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      tabIndex={disabled ? -1 : (rest as LinkProps).tabIndex}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {loading ? <span className="DsLink-iconStart DsLink-spinner"><RotateRight /></span> : iconStart && <span className="DsLink-iconStart">{iconStart}</span>}
      {children != null && <span className="DsLink-label" style={loading ? visuallyHidden : undefined}>{children}</span>}
      {!loading && end && <span className="DsLink-iconEnd">{end}</span>}
      {external && <span style={visuallyHidden}> (otwiera się w nowej karcie)</span>}
    </Link>
  );
}

export default DsLink;
