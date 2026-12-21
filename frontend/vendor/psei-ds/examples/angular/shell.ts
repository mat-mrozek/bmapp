import { Component, input } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { MatDivider } from '@angular/material/divider';
import { DsBreadcrumbs, type DsBreadcrumb } from '../../adapters/angular/ds-material';

/** Rama aplikacji desktopowej: sidebar (tone=onColor) + main (padding 28/32, odstęp 24) + metadata. */
@Component({
  selector: 'app-shell',
  imports: [MatSidenavModule, MatListModule, MatIcon, MatDivider, DsBreadcrumbs],
  template: `
    <mat-sidenav-container class="container">
      <mat-sidenav mode="side" opened [disableClose]="true">
        <div class="sidebar">
          <!-- pse_logo (znak podstawowy) z biblioteki PSE: na ciemnym tle white, na jasnym default. Sidebar stoi na surface/inverse,
               które w trybie Dark jest jasne, więc wariant logo idzie za atrybutem data-ds-theme. -->
          <div class="logo"><img class="white" src="/assets/pseLogo.white.svg" alt="Polskie Sieci Elektroenergetyczne" height="48" /><img class="default" src="/assets/pseLogo.default.svg" alt="Polskie Sieci Elektroenergetyczne" height="48" /></div>
          <mat-nav-list aria-label="Nawigacja główna">
            @for (n of nav; track n[1]) {
              <a mat-list-item href="#" [activated]="n[1] === active()" [attr.aria-current]="n[1] === active() ? 'page' : null">
                <mat-icon matListItemIcon>{{ n[0] }}</mat-icon><span matListItemTitle>{{ n[1] }}</span>
              </a>
            }
          </mat-nav-list>
          <div class="footer"><mat-divider />
            <mat-nav-list><a mat-list-item href="#"><mat-icon matListItemIcon>account_circle</mat-icon><span matListItemTitle>Anna Kowalska</span><mat-icon matListItemMeta>logout</mat-icon></a></mat-nav-list>
          </div>
        </div>
      </mat-sidenav>
      <mat-sidenav-content>
        <main>
          <ds-breadcrumbs [items]="crumbs()" />
          <header><h1 class="ds-typography-headings-h1">{{ title() }}</h1><p class="ds-typography-body-medium">{{ description() }}</p></header>
          <div class="body"><ng-content /></div>
          <div class="meta ds-typography-body-small"><span>Ostatnia aktualizacja: 27.10.2026, 14:32 | Europe/Warsaw</span><span>Wersja systemu 2.4.1</span></div>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>`,
  styles: `
    .container { min-height: 100vh; }
    .sidebar { display: flex; flex-direction: column; min-height: 100%; }
    .logo { height: 64px; box-sizing: border-box; padding: 8px; display: flex; align-items: center; }
    .logo img { display: block; height: 48px; width: auto; } .logo .default { display: none; }
    :host-context([data-ds-theme="dark"]) .logo .white { display: none; } :host-context([data-ds-theme="dark"]) .logo .default { display: block; }
    .footer { margin-top: auto; }
    main { padding: 28px 32px; display: flex; flex-direction: column; gap: 24px; min-height: 100vh; box-sizing: border-box; }
    header { display: flex; flex-direction: column; gap: 8px; }
    h1, p { margin: 0; } p { color: var(--ds-text-secondary); }
    .body { flex: 1; }
    .meta { display: flex; justify-content: space-between; color: var(--ds-text-secondary); }
  `,
})
export class AppShell {
  readonly active = input.required<string>();
  readonly crumbs = input.required<DsBreadcrumb[]>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  protected readonly nav = [['home', 'Pulpit'], ['assignment', 'Zlecenia'], ['menu_book', 'LogBook'], ['route', 'Planówka'], ['event_note', 'Plan pracy'], ['calendar_month', 'Harmonogram'], ['groups', 'Członkowie załóg'], ['flight', 'Śmigłowce'], ['warehouse', 'Infrastruktura'], ['description', 'Dokumentacja']];
}
