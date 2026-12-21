import { Component } from '@angular/core';
import { AgGridAngular, type ICellRendererAngularComp, type IHeaderAngularComp } from 'ag-grid-angular';
import { ModuleRegistry, type ColDef, type ICellRendererParams } from 'ag-grid-community';
import { AllEnterpriseModule } from 'ag-grid-enterprise';
import { AG_GRID_LOCALE_PL } from '@ag-grid-community/locale';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatChip } from '@angular/material/chips';
import { dsGridTheme, dsColumnTypes, dsDefaultColDef } from '../../adapters/agGrid/dsGridTheme';
import { DsButton, DsChip, type DsChipColor } from '../../adapters/angular/ds-material';
import { AppShell } from './shell';
ModuleRegistry.registerModules([AllEnterpriseModule]);

@Component({
  selector: 'app-actions-cell', imports: [MatButton, MatIcon, DsButton],
  template: `<div class="a">
    <button mat-stroked-button dsButton dsIconOnly dsSize="extraSmall" aria-label="Podgląd"><mat-icon>visibility</mat-icon></button>
    <button mat-stroked-button dsButton dsIconOnly dsSize="extraSmall" [attr.aria-label]="act === 'archive' ? 'Archiwizuj' : 'Usuń'" [disabled]="act === 'deleteOff'"><mat-icon>{{ act === 'archive' ? 'archive' : 'delete' }}</mat-icon></button>
  </div>`,
  styles: `.a { display: flex; gap: 4px; align-items: center; height: 100%; }`,
})
class ActionsCell implements ICellRendererAngularComp { act = ''; agInit(p: ICellRendererParams) { this.act = p.data.act; } refresh() { return false; } }

@Component({ selector: 'app-refresh-header', imports: [MatButton, MatIcon, DsButton], template: `<button mat-stroked-button dsButton dsIconOnly dsSize="extraSmall" aria-label="Odśwież"><mat-icon>refresh</mat-icon></button>` })
class RefreshHeader implements IHeaderAngularComp { agInit() {} refresh() { return false; } }

@Component({ selector: 'app-link-cell', template: `<a class="ds-link" href="#">{{ v }}</a>` })
class LinkCell implements ICellRendererAngularComp { v = ''; agInit(p: ICellRendererParams) { this.v = p.value; } refresh() { return false; } }

const STATUS: Record<string, DsChipColor> = { 'W przygotowaniu': 'primary', 'Wysłane': 'neutral', 'Zatwierdzone': 'success' };
@Component({ selector: 'app-status-cell', imports: [MatChip, DsChip], template: `<mat-chip dsChip dsVariant="soft" dsSize="small" [dsColor]="c">{{ v }}</mat-chip>` })
class StatusCell implements ICellRendererAngularComp { v = ''; c: DsChipColor = 'neutral'; agInit(p: ICellRendererParams) { this.v = p.value; this.c = STATUS[p.value]; } refresh() { return false; } }

@Component({
  selector: 'app-flights', imports: [AgGridAngular, AppShell],
  template: `
    <app-shell active="Zlecenia" [crumbs]="[{ label: 'Pulpit', icon: 'home' }, { label: 'Zlecenia', icon: 'assignment' }]"
      title="Zlecenia na lot" description="Przeglądaj zlecenia na lot i sprawdzaj ich aktualny status.">
      <ag-grid-angular style="height: 432px; display: block" [theme]="theme" [rowData]="rows" [columnDefs]="cols" [columnTypes]="types" [localeText]="locale"
        [defaultColDef]="defaultColDef" [pagination]="true" [paginationPageSize]="10" [paginationPageSizeSelector]="false" />
    </app-shell>`,
})
export class Flights {
  theme = dsGridTheme; types = dsColumnTypes; locale = AG_GRID_LOCALE_PL; defaultColDef: ColDef = { ...dsDefaultColDef, floatingFilter: true };
  rows = [
    ['001/Z/2025', '2025-01-19', 'Anna Kowalska', 'POLe57520mu494', 'W przygotowaniu', 'delete'],
    ['002/Z/2025', '2025-06-14', 'Jan Nowak', 'POLf45890vl490', 'W przygotowaniu', 'delete'],
    ['003/Z/2025', '2025-03-17', 'Piotr Wiśniewski', 'POLf67170mw856', 'Wysłane', 'deleteOff'],
    ['004/Z/2025', '2025-12-16', 'Michał Kowalczyk', 'POLm86254cr173', 'Wysłane', 'deleteOff'],
    ['005/Z/2025', '2025-12-09', 'Katarzyna Wójcik', 'POLw93044uw895', 'Zatwierdzone', 'archive'],
    ['006/Z/2025', '2025-09-21', 'Małgorzata Kamińska', 'POLr15340hl206', 'Zatwierdzone', 'archive'],
  ].map(([no, date, author, craft, status, act]) => ({ no, date, author, craft, unit: 'PK', status, act }));
  cols: ColDef[] = [
    { headerName: '', width: 80, sortable: false, filter: false, floatingFilter: false, headerComponent: RefreshHeader, cellRenderer: ActionsCell },
    { field: 'no', headerName: 'Numer', type: 'dsText', width: 135, cellRenderer: LinkCell },
    { field: 'date', headerName: 'Data ważności', type: 'dsDate', width: 155 },
    { field: 'author', headerName: 'Sporządził', type: 'dsText', width: 190 },
    { field: 'craft', headerName: 'Statek powietrzny', type: 'dsSet', width: 190 },
    { field: 'unit', headerName: 'Jednostka zlecająca', type: 'dsSet', width: 197 },
    { field: 'status', headerName: 'Status', type: 'dsSet', flex: 1, sort: 'asc', cellRenderer: StatusCell },
  ];
}
