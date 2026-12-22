/**
 * PSEI Design System – avatar 0.14.1: MUI Avatar z rozmiarami DS, inicjałami, fallbackiem i badge.
 * Fallback jak w Spec: zdjęcie (src) → inicjały z name → ikona (domyślnie person).
 * shape="circular" dla osób, "rounded" dla obiektów i organizacji. W listItem używaj size="medium" (40).
 *
 *   <DsAvatar name="Anna Kowalska" />                          // inicjały „AK”, 40 px
 *   <DsAvatar name="Anna Kowalska" src={url} size="small" />   // zdjęcie z alt
 *   <DsAvatar shape="rounded" icon={<FactoryRoundedIcon />} />  // obiekt
 *   <DsAvatar name="Anna Kowalska" badge="success" badgeLabel="Dostępna" />
 *
 * Gdy obok avatara jest widoczna nazwa, ustaw decorative (avatar znika z drzewa dostępności).
 */
import { type ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import SvgIcon from '@mui/material/SvgIcon';
import { visuallyHidden } from '@mui/utils';

export type DsAvatarSize = 'extraSmall' | 'small' | 'medium' | 'mediumRaised' | 'large';
export type DsBadgeColor = 'error' | 'primary' | 'success' | 'warning' | 'info' | 'neutral';

// rozmiar = size/control/*; inicjały w stylach Strong: labelSmall → labelMedium → labelLarge → body/medium → h2 (do 0.13.x h6, ta sama wartość 20); ikona 16 / 20 / 24 / 24 / 32
const SIZES: Record<DsAvatarSize, { box: string; font: string; lineHeight: number; letterSpacing: string; icon: number }> = {
  extraSmall: { box: 'size-control-extraSmall', font: 'typographySize-labelSmall', lineHeight: 1.3, letterSpacing: 'letterSpacing-none', icon: 16 },
  small: { box: 'size-control-small', font: 'typographySize-labelMedium', lineHeight: 1.3, letterSpacing: 'letterSpacing-xs', icon: 20 },
  medium: { box: 'size-control-medium', font: 'typographySize-labelLarge', lineHeight: 1.4, letterSpacing: 'letterSpacing-xs', icon: 24 },
  mediumRaised: { box: 'size-control-mediumRaised', font: 'typographySize-bodyMedium', lineHeight: 1.4, letterSpacing: 'letterSpacing-xs', icon: 24 },
  large: { box: 'size-control-large', font: 'typographySize-h2', lineHeight: 1.6, letterSpacing: 'letterSpacing-sm', icon: 32 },
};
const v = (name: string) => `var(--ds-${name})`;

/** Inicjały: pierwsza litera pierwszego i ostatniego słowa („Anna Maria Kowalska” → „AK”). */
export function dsInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const first = words[0][0], last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toLocaleUpperCase('pl');
}

// ic:round-person (Material Icons Rounded)
const PersonIcon = () => (
  <SvgIcon><path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V19C4 19.55 4.45 20 5 20H19C19.55 20 20 19.55 20 19V18C20 15.34 14.67 14 12 14Z" /></SvgIcon>
);

export interface DsAvatarProps {
  /** Imię i nazwisko albo nazwa obiektu: alt zdjęcia, źródło inicjałów i etykieta dostępności. */
  name?: string;
  /** Adres zdjęcia (type=image). */
  src?: string;
  /** Ikona dla type=icon (domyślnie person). */
  icon?: ReactNode;
  size?: DsAvatarSize;
  shape?: 'circular' | 'rounded';
  /** Kropka w prawym dolnym rogu (np. success = dostępny). Podaj też badgeLabel. */
  badge?: DsBadgeColor;
  /** Tekstowy odpowiednik badge dla czytnika ekranu, np. „Dostępna”. */
  badgeLabel?: string;
  /** Avatar obok widocznej nazwy: ukryty przed czytnikiem ekranu. */
  decorative?: boolean;
  className?: string;
}

export function DsAvatar({ name, src, icon, size = 'medium', shape = 'circular', badge, badgeLabel, decorative, className }: DsAvatarProps) {
  const s = SIZES[size];
  const initials = name ? dsInitials(name) : '';
  const a11y = decorative ? { 'aria-hidden': true } : src ? {} : name ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true };
  const avatar = (
    <Avatar
      src={src}
      alt={src ? name : undefined}
      variant={shape}
      className={[`DsAvatar-${size}`, className].filter(Boolean).join(' ')}
      {...a11y}
      sx={{
        width: v(s.box), height: v(s.box),
        fontSize: v(s.font), lineHeight: s.lineHeight, letterSpacing: v(s.letterSpacing),
        '& .MuiSvgIcon-root': { fontSize: s.icon },
      }}
    >
      {initials || icon || <PersonIcon />}
    </Avatar>
  );
  if (!badge) return avatar;
  return (
    <Badge
      variant="dot"
      color={badge}
      overlap={shape === 'circular' ? 'circular' : 'rectangular'}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      {avatar}
      {badgeLabel && <span style={visuallyHidden}>{badgeLabel}</span>}
    </Badge>
  );
}

export default DsAvatar;
