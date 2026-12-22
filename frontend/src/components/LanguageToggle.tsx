import { useTranslation } from 'react-i18next';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import { changeLanguage } from '../i18n';
import {
  FALLBACK_LANGUAGE,
  SUPPORTED_LANGUAGES,
  isSupported,
  type Language,
} from '../i18n/languages';
import { PolishFlag, UnionFlag } from './flags';
import { MENU_ICON_SLOT } from './menuIconSlot';

const FLAG = { en: UnionFlag, pl: PolishFlag } as const;
const SWITCH_TO = { en: 'language.switchToEn', pl: 'language.switchToPl' } as const;
const CURRENT = { en: 'language.currentEn', pl: 'language.currentPl' } as const;

/**
 * The language control, an item of the account menu (decision D5,
 * 21.12.2026: the header drawn in Figma has no room of its own for it).
 *
 * Captioned with the language it would switch to - its flag and its own name.
 * The caption alone is ambiguous ("Polski": is the page Polish, or will it
 * be?), so the accessible name says which way it goes and the description
 * says where you are now.
 *
 * A toggle has two states, and so does the language list; `languages.test.ts`
 * holds that, so a third language cannot arrive without a different control.
 */
export function LanguageToggle({ onSwitched }: { onSwitched?: () => void }) {
  const { t, i18n } = useTranslation();
  const active: Language = isSupported(i18n.language) ? i18n.language : FALLBACK_LANGUAGE;
  const next = SUPPORTED_LANGUAGES.find((language) => language !== active) ?? active;
  const Flag = FLAG[next];

  return (
    <MenuItem
      onClick={() => {
        void changeLanguage(next);
        onSwitched?.();
      }}
      aria-label={t(SWITCH_TO[next])}
      title={t(CURRENT[active])}
    >
      <ListItemIcon sx={MENU_ICON_SLOT}>
        <Flag data-flag={next} />
      </ListItemIcon>
      {/* Marked with its own language, so a reader that does voice the caption
          says "Polski" as Polish rather than as an English word. */}
      <ListItemText>
        <span lang={next}>{t(`language.${next}`)}</span>
        <span className="visually-hidden">{t(CURRENT[active])}</span>
      </ListItemText>
    </MenuItem>
  );
}
