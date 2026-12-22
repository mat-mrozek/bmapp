/**
 * PSEI Design System – formaty dat dla Angular Material 0.14.1 (mat-datepicker, mat-timepicker).
 * Format DS: data DD.MM.RRRR, godzina GG:MM (24 h), data z godziną „DD.MM.RRRR, GG:MM”.
 * Adapter: date-fns z polskim locale (tydzień od poniedziałku, polskie nazwy miesięcy).
 * Wymaga: @angular/material-date-fns-adapter i date-fns. Przetestowane na Angular Material 22.2.3 + date-fns 4.4.
 *
 * W app.config.ts: providers: [provideDsMaterial(), provideDsDates()]
 * Style pól i kalendarza są w _ds-material.scss (pole daty to zwykły matInput w mat-form-field).
 */
import { Injectable, makeEnvironmentProviders } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, type MatDateFormats } from '@angular/material/core';
import { DateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MAT_TIMEPICKER_CONFIG } from '@angular/material/timepicker';
import { pl } from 'date-fns/locale';

/** Tokeny date-fns. Zmiana formatu w całej aplikacji = zmiana tylko tutaj (i w paczce DS). */
export const DS_DATE_FORMATS: MatDateFormats = {
  parse: { dateInput: 'dd.MM.yyyy', timeInput: 'HH:mm' },
  display: {
    dateInput: 'dd.MM.yyyy',
    timeInput: 'HH:mm',
    timeOptionLabel: 'HH:mm',
    monthYearLabel: 'LLLL yyyy',
    dateA11yLabel: 'd MMMM yyyy',
    monthYearA11yLabel: 'LLLL yyyy',
  },
};
/** Data z godziną do wyświetlania (tabele, metadane): „DD.MM.RRRR, GG:MM”. */
export const DS_DATE_TIME_DISPLAY = 'dd.MM.yyyy, HH:mm';

/** Skróty dni w nagłówku kalendarza jak w Figmie (dwuliterowe; Angular Material domyślnie pokazuje jedną literę). Od niedzieli, jak w DateAdapter. */
export const DS_WEEKDAYS_SHORT = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'so'];

/** date-fns adapter z dwuliterowymi skrótami dni (styl 'narrow' to nagłówek mat-calendar). */
@Injectable()
export class DsDateFnsAdapter extends DateFnsAdapter {
  override getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[] {
    return style === 'narrow' ? DS_WEEKDAYS_SHORT : super.getDayOfWeekNames(style);
  }
}

export function provideDsDates() {
  return makeEnvironmentProviders([
    { provide: MAT_DATE_LOCALE, useValue: pl },
    { provide: DateAdapter, useClass: DsDateFnsAdapter },
    { provide: MAT_DATE_FORMATS, useValue: DS_DATE_FORMATS },
    // timePicker: lista co 30 min (DS); 15 min ustaw na pickerze: <mat-timepicker interval="15m">
    { provide: MAT_TIMEPICKER_CONFIG, useValue: { interval: '30m' } },
  ]);
}
