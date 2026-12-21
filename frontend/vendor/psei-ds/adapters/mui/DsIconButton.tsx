/**
 * PSEI Design System – button label=off (icon-only). Okrągły kontener (borderRadius/full), kwadrat o wysokości rozmiaru.
 * extraSmall (24, ikona 16) istnieje wyłącznie jako icon-only: akcje wiersza w tabelach.
 * aria-label jest wymagany: przycisk bez etykiety jest niedostępny dla czytników ekranu.
 */
import Button, { type ButtonProps } from '@mui/material/Button';

const SIZE = { extraSmall: 24, small: 32, medium: 40, large: 56 } as const;
const ICON = { extraSmall: 16, small: 20, medium: 24, large: 32 } as const;

export type DsIconButtonProps = Omit<ButtonProps, 'startIcon' | 'endIcon' | 'children' | 'size'> & {
  'aria-label': string;
  icon: React.ReactNode;
  size?: keyof typeof SIZE;
};

export function DsIconButton({ icon, size = 'small', sx, ...props }: DsIconButtonProps) {
  return (
    <Button
      size={size}
      {...props}
      sx={[
        {
          width: SIZE[size],
          minWidth: SIZE[size],
          height: SIZE[size],
          padding: 0,
          borderRadius: 'var(--ds-borderRadius-full)',
          '& .MuiSvgIcon-root, & svg': { fontSize: ICON[size], width: ICON[size], height: ICON[size] },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {icon}
    </Button>
  );
}
