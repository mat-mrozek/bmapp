import { useTranslation } from 'react-i18next';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import { DsIconButton } from '../../vendor/psei-ds/adapters/mui/DsIconButton';
import { useTheme } from '../theme/ThemeProvider';

const SWITCH_TO = { dark: 'theme.switchToDark', light: 'theme.switchToLight' } as const;
const CURRENT = { dark: 'theme.currentDark', light: 'theme.currentLight' } as const;

/**
 * The theme control in the header: one click switches to the other theme
 * (`iconButton · Motyw` in the BM-app topBar, button dark ghost medium,
 * no label). The icon shows the theme it switches to; the accessible name
 * says which way it goes and the description says where you are now.
 */
export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, next, toggle } = useTheme();

  return (
    <DsIconButton
      icon={next === 'dark' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
      color="dark"
      variant="text"
      size="medium"
      onClick={toggle}
      aria-label={t(SWITCH_TO[next])}
      aria-description={t(CURRENT[theme])}
      title={t(CURRENT[theme])}
    />
  );
}
