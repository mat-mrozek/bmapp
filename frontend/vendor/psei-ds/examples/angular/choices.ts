import { Component } from '@angular/core';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatIcon } from '@angular/material/icon';
import { MatCard } from '@angular/material/card';
import { DsChoice, DsChoiceGroup, DsToggleGroup } from '../../adapters/angular/ds-material';

@Component({
  selector: 'app-choices',
  imports: [MatCheckbox, MatRadioButton, MatRadioGroup, MatButtonToggle, MatButtonToggleGroup, MatIcon, MatCard, DsChoice, DsChoiceGroup, DsToggleGroup],
  template: `
    <mat-card appearance="outlined" class="card">
      <div class="row" id="sizes">
        @for (s of sizes; track s) {
          <div class="row tight">
            <mat-checkbox dsChoice [dsSize]="s" /><mat-checkbox dsChoice [dsSize]="s" checked /><mat-checkbox dsChoice [dsSize]="s" indeterminate />
            <mat-checkbox dsChoice [dsSize]="s" dsColor="primary" checked /><mat-radio-button dsChoice [dsSize]="s" checked name="r{{ s }}" /><mat-radio-button dsChoice [dsSize]="s" name="r{{ s }}" />
          </div>
        }
      </div>
      <div class="row">
        <mat-checkbox id="lblS" dsChoice dsSize="small" dsColor="primary" checked>Small</mat-checkbox>
        <mat-checkbox id="lblM" dsChoice dsColor="primary" checked>Medium</mat-checkbox>
        <mat-checkbox id="lblL" dsChoice dsSize="large" dsColor="primary" checked>Large</mat-checkbox>
        <mat-checkbox dsChoice dsColor="primary" checked disabled>Wyłączony</mat-checkbox>
        <mat-radio-button dsChoice dsColor="primary" checked name="x">Radio</mat-radio-button>
      </div>
      <div class="row top">
        <ds-choice-group id="grp" label="Zakres patrolu" helper="Wybierz co najmniej jedną opcję">
          <mat-checkbox dsChoice dsColor="primary" checked>Linie 400 kV</mat-checkbox>
          <mat-checkbox dsChoice dsColor="primary">Linie 220 kV</mat-checkbox>
          <mat-checkbox dsChoice dsColor="primary">Stacje</mat-checkbox>
        </ds-choice-group>
        <ds-choice-group label="Zgody" helper="Zgoda jest wymagana" state="error"><mat-checkbox dsChoice>Akceptuję regulamin</mat-checkbox></ds-choice-group>
        <ds-choice-group label="Przepisy wykonania lotu">
          <mat-radio-group value="vfr" aria-label="Przepisy wykonania lotu">
            <mat-radio-button dsChoice dsColor="primary" value="vfr">VFR</mat-radio-button>
            <mat-radio-button dsChoice dsColor="primary" value="ifr">IFR</mat-radio-button>
          </mat-radio-group>
        </ds-choice-group>
      </div>
      <div class="row">
        @for (s of sizes; track s) {
          <mat-button-toggle-group dsToggleGroup [dsSize]="s" value="list" aria-label="Widok" [class]="'tg-' + s">
            <mat-button-toggle value="list"><mat-icon>list</mat-icon>Lista</mat-button-toggle>
            <mat-button-toggle value="grid"><mat-icon>grid_view</mat-icon>Kafelki</mat-button-toggle>
            <mat-button-toggle value="map" disabled>Mapa</mat-button-toggle>
          </mat-button-toggle-group>
        }
      </div>
    </mat-card>`,
  styles: `.card { margin: 32px; padding: 32px; display: flex; flex-direction: column; gap: 32px; width: 1000px; } .row { display: flex; gap: 40px; align-items: center; } .row.tight { gap: 16px; } .row.top { align-items: flex-start; gap: 64px; }`,
})
export class Choices { sizes = ['small', 'medium', 'large'] as const; }
