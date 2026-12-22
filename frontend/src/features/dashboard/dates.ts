/**
 * The dashboard's dates, written as the design system writes them: DD.MM,
 * a short weekday before a meeting's date, and today's date in words.
 *
 * All of them are wall-clock values on the organization's clock: built as
 * UTC and formatted in UTC, so a reader in another zone sees the day the team
 * meets.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LOCALES } from '../../i18n/format';
import { FALLBACK_LANGUAGE, isSupported } from '../../i18n/languages';

function utc(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function useDashboardDates() {
  const { i18n } = useTranslation();
  const language = isSupported(i18n.language) ? i18n.language : FALLBACK_LANGUAGE;
  return useMemo(() => {
    const locale = LOCALES[language];
    const weekday = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short' });
    const long = new Intl.DateTimeFormat(locale, {
      timeZone: 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const dayMonth = (date: string) => `${date.slice(8, 10)}.${date.slice(5, 7)}`;
    return {
      /** "18.12": a due date. */
      dayMonth,
      /** "pon. 21.12": a meeting's day. */
      meetingDay: (date: string) => `${weekday.format(utc(date))} ${dayMonth(date)}`,
      /** "Środa, 16 grudnia 2026": today, in the page's title row. */
      today: (date: string) => {
        const text = long.format(utc(date));
        return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
      },
      /** "09:30": a start time, which may arrive with seconds. */
      time: (time: string) => time.slice(0, 5),
    };
  }, [language]);
}
