import { Component } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatDivider } from '@angular/material/divider';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatCard } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { DsButton, DsField } from '../../adapters/angular/ds-material';
import { AppShell } from './shell';

@Component({
  selector: 'app-logbook',
  imports: [MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggle, MatDivider, MatButton, MatIcon, MatCard, MatDatepickerModule, MatTimepickerModule, DsButton, DsField, AppShell],
  template: `
    <app-shell active="LogBook" [crumbs]="[{ label: 'Pulpit', icon: 'home' }, { label: 'LogBook' }, { label: 'Nowy wpis' }]"
      title="Nowy wpis do LogBooka" description="Uzupełnij dane lotu, przebieg operacji i skład załogi. Pola oznaczone * są obowiązkowe.">
      <mat-card appearance="outlined"><form class="card">
        <h2 class="ds-typography-headings-h3">Dane lotu</h2>
        <div class="row">
          <mat-form-field dsField><mat-label>Numer zlecenia na lot</mat-label><mat-select value="1"><mat-option value="1">005/Z/2025</mat-option></mat-select></mat-form-field>
          <mat-form-field dsField><mat-label>Pozycja planu lotu</mat-label><mat-select value="1"><mat-option value="1">Poz. 3 · patrol linii</mat-option></mat-select></mat-form-field>
          <mat-form-field dsField><mat-label>Statek powietrzny *</mat-label><mat-select value="1"><mat-option value="1">SP-HXA</mat-option><mat-option value="2">SP-HXB</mat-option></mat-select></mat-form-field>
          <mat-form-field dsField><mat-label>Data lotu *</mat-label><input matInput [matDatepicker]="flightDate" [value]="date" /><mat-datepicker-toggle matIconSuffix [for]="flightDate" /><mat-datepicker #flightDate /></mat-form-field>
        </div>
        <mat-slide-toggle checked>Lot zrealizowany zgodnie z planem</mat-slide-toggle>
        <div class="row">
          @for (f of [['Podmiot zlecający *', 'PSE S.A.'], ['Jednostka zlecająca *', 'PK'], ['Typ lotu *', 'Patrol linii'], ['Przepisy wykonania lotu *', 'VFR']]; track f[0]) {
            <mat-form-field dsField><mat-label>{{ f[0] }}</mat-label><mat-select value="1"><mat-option value="1">{{ f[1] }}</mat-option></mat-select></mat-form-field>
          }
        </div>
        <mat-divider />
        <h2 class="ds-typography-headings-h3">Zakres zadania</h2>
        <div class="row2">
          <mat-form-field dsField><mat-label>Pozycja w harmonogramie</mat-label><mat-select><mat-option value="1">Poz. 1</mat-option></mat-select></mat-form-field>
          <mat-form-field dsField><mat-label>Zadanie inwestycyjne</mat-label><input matInput /></mat-form-field>
        </div>
        <mat-form-field dsField><mat-label>Obiekty podlegające patrolowaniu</mat-label><mat-select><mat-option value="1">Linia 400 kV</mat-option></mat-select></mat-form-field>
        <mat-form-field dsField dsSize="large" floatLabel="always"><mat-label>Uwagi</mat-label><textarea matInput rows="4" placeholder="Dodatkowe informacje o locie"></textarea></mat-form-field>
        <mat-divider />
        <h2 class="ds-typography-headings-h3">Przebieg operacji lotniczej</h2>
        <div class="row">
          <mat-form-field dsField><mat-label>Miejsce startu *</mat-label><input matInput value="Baza Warszawa-Babice" /></mat-form-field>
          <mat-form-field dsField><mat-label>Start (UTC) *</mat-label><input matInput [matTimepicker]="startTime" [value]="start" /><mat-timepicker-toggle matIconSuffix [for]="startTime" /><mat-timepicker #startTime /></mat-form-field>
          <mat-form-field dsField><mat-label>Miejsce lądowania *</mat-label><input matInput value="Baza Warszawa-Babice" /></mat-form-field>
          <mat-form-field dsField><mat-label>Lądowanie (UTC) *</mat-label><input matInput value="10:45" /><mat-icon matSuffix>schedule</mat-icon></mat-form-field>
        </div>
        <div class="row">
          <mat-form-field dsField><mat-label>Czas lotu</mat-label><input matInput value="01:45" disabled /><mat-hint>Liczony z godzin startu i lądowania</mat-hint></mat-form-field>
          <mat-form-field dsField><mat-label>Lądowania w dzień</mat-label><input matInput type="number" /></mat-form-field>
          <mat-form-field dsField><mat-label>Lądowania w nocy</mat-label><input matInput type="number" /></mat-form-field>
        </div>
        <div class="row">
          <mat-form-field dsField><mat-label>Pozostało paliwa (l) *</mat-label><input matInput type="number" /></mat-form-field>
          <mat-form-field dsField><mat-label>Stan licznika (h) *</mat-label><input matInput type="number" /></mat-form-field>
        </div>
        <mat-divider />
        <h2 class="ds-typography-headings-h3">Załoga na pokładzie</h2>
        @for (c of [['Pilot dowódca', 'Jan Nowak'], ['Obserwator', 'Piotr Wiśniewski']]; track c[0]) {
          <div class="row">
            <mat-form-field dsField><mat-label>Funkcja *</mat-label><mat-select value="1"><mat-option value="1">{{ c[0] }}</mat-option></mat-select></mat-form-field>
            <mat-form-field dsField><mat-label>Członek załogi *</mat-label><mat-select value="1"><mat-option value="1">{{ c[1] }}</mat-option></mat-select></mat-form-field>
            <div><button mat-button dsButton dsStyle="dark" dsIconOnly dsSize="medium" type="button" aria-label="Usuń członka załogi"><mat-icon>delete_outline</mat-icon></button></div>
          </div>
        }
        <div><button mat-stroked-button dsButton dsSize="medium" type="button"><mat-icon>add</mat-icon>Dodaj członka załogi</button></div>
        <mat-divider />
        <div class="actions">
          <button mat-button dsButton dsStyle="dark" dsSize="medium" type="button">Anuluj</button>
          <button mat-flat-button dsButton dsSize="medium" type="submit">Zapisz wpis</button>
        </div>
      </form></mat-card>
    </app-shell>`,
  styles: `
    .card { padding: 32px; display: flex; flex-direction: column; gap: 24px; }
    h2 { margin: 0; }
    .row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; align-items: start; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .actions { display: flex; justify-content: space-between; }
    mat-slide-toggle { align-self: flex-start; }
  `,
})
export class Logbook {
  date = new Date(2026, 9, 27);
  start = new Date(2026, 9, 27, 9, 0);
}
