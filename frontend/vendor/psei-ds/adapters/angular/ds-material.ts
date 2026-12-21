/**
 * PSEI Design System – Angular Material (M3) 0.14.0: dyrektywy osi DS, breadcrumbs i providery.
 * Przetestowane na Angular 22.2.3 / Angular Material 22.2.3. Style: ds-material.scss.
 *
 * Osie z Figmy, których Angular Material nie ma, idą przez dyrektywy ustawiające atrybuty data-ds-*:
 *   <button mat-flat-button dsButton dsStyle="dark" dsSize="medium">    button appearance=filled
 *   <button mat-stroked-button dsButton dsIconOnly dsSize="extraSmall" aria-label="Podgląd"><mat-icon>visibility</mat-icon></button>
 *   <mat-chip dsChip dsVariant="soft" dsColor="success" dsSize="small">  chip
 *   <mat-form-field dsField dsSize="large">                             textField / select / textFieldMultiline
 */
import { booleanAttribute, Component, computed, DestroyRef, Directive, DOCUMENT, inject, Injectable, input, makeEnvironmentProviders, model, output, provideAppInitializer, signal } from '@angular/core';
import { CdkAccordionModule } from '@angular/cdk/accordion';
import { MatListModule } from '@angular/material/list';
import { MAT_RIPPLE_GLOBAL_OPTIONS } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MAT_SLIDE_TOGGLE_DEFAULT_OPTIONS } from '@angular/material/slide-toggle';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { MAT_DIALOG_DEFAULT_OPTIONS } from '@angular/material/dialog';
import { MAT_BUTTON_TOGGLE_DEFAULT_OPTIONS } from '@angular/material/button-toggle';
import { MAT_SELECT_CONFIG } from '@angular/material/select';
import { MatIcon, MatIconRegistry } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';

export type DsButtonStyle = 'primary' | 'tertiary' | 'inverse' | 'dark' | 'error' | 'success' | 'info' | 'warning';
export type DsButtonSize = 'extraSmall' | 'small' | 'medium' | 'large';
export type DsChipVariant = 'filled' | 'soft' | 'outlined';
export type DsChipColor = 'primary' | 'error' | 'info' | 'success' | 'warning' | 'neutral' | 'inverse' | 'dark';
export type DsFieldSize = 'medium' | 'mediumRaised' | 'large';

/**
 * button: appearance filled / outlined / ghost = mat-flat-button / mat-stroked-button / mat-button.
 * Domyślnie style=primary, size=small (jak domyślna instancja w Figmie).
 * dsIconOnly = label=off: okrąg; size=extraSmall (24 px) istnieje wyłącznie jako icon-only (akcje wiersza w tabelach).
 */
@Directive({
  selector: '[dsButton]',
  host: { '[attr.data-ds-style]': 'dsStyle()', '[attr.data-ds-size]': 'dsSize()', '[attr.data-ds-icon-only]': 'dsIconOnly() ? "" : null' },
})
export class DsButton {
  readonly dsStyle = input<DsButtonStyle>('primary');
  readonly dsSize = input<DsButtonSize>('small');
  readonly dsIconOnly = input(false, { transform: booleanAttribute });
}

/** chip: variant filled / soft / outlined, color (neutral = bez semantyki), size medium (32, pigułka) / small (24, radius/chip). */
@Directive({
  selector: 'mat-chip[dsChip]',
  host: { 'data-ds-chip': '', '[attr.data-ds-variant]': 'dsVariant()', '[attr.data-ds-color]': 'dsColor()', '[attr.data-ds-size]': 'dsSize()' },
})
export class DsChip {
  readonly dsVariant = input<DsChipVariant>('filled');
  readonly dsColor = input<DsChipColor>('neutral');
  readonly dsSize = input<'medium' | 'small'>('medium');
}

/** textField / select: rozmiar pola jak w DS. medium = 40 px (domyślny), mediumRaised = 48, large = 56. */
@Directive({ selector: 'mat-form-field[dsField]', host: { '[attr.data-ds-size]': 'dsSize()' } })
export class DsField {
  readonly dsSize = input<DsFieldSize>('medium');
}

export type DsChoiceColor = 'neutral' | 'primary' | 'info' | 'error' | 'warning' | 'success' | 'dark' | 'inverse';

/**
 * checkbox / radio: kolor i rozmiar jak w DS. Domyślnie color=neutral, size=medium (glif 20, etykieta 12 px).
 *   <mat-checkbox dsChoice dsColor="primary">Linie 400 kV</mat-checkbox>
 *   <mat-radio-button dsChoice dsSize="large" value="vfr">VFR</mat-radio-button>
 */
@Directive({
  selector: 'mat-checkbox[dsChoice], mat-radio-button[dsChoice]',
  host: { '[attr.data-ds-color]': 'dsColor()', '[attr.data-ds-size]': 'dsSize()' },
})
export class DsChoice {
  readonly dsColor = input<DsChoiceColor>('neutral');
  readonly dsSize = input<'small' | 'medium' | 'large'>('medium');
}

/**
 * card (klikalna): mat-card appearance="outlined" dsCard [dsTone]="'highlight'" + element akcji na całej karcie:
 *   <mat-card appearance="outlined" dsCard><a class="ds-card-action" href="/linie/400">…treść z paddingiem…</a></mat-card>
 * Nieklikalna powierzchnia to paper (mat-card bez dsCard). Jedna karta highlight na ekran.
 */
@Directive({ selector: 'mat-card[dsCard]', host: { 'data-ds-card': '', '[attr.data-ds-tone]': 'dsTone()' } })
export class DsCard {
  readonly dsTone = input<'default' | 'highlight'>('default');
}

/** toggleButtonGroup: rozmiar toru. small = 32 px (domyślny), medium = 40, large = 56. */
@Directive({ selector: 'mat-button-toggle-group[dsToggleGroup]', host: { '[attr.data-ds-size]': 'dsSize()' } })
export class DsToggleGroup {
  readonly dsSize = input<'small' | 'medium' | 'large'>('small');
}

/**
 * checkboxGroup / radioGroup: nagłówek (labelMediumStrong), opcje (odstęp spacing/1), helper; state maluje tylko nagłówek i helper.
 *   <ds-choice-group label="Zakres patrolu" helper="Wybierz co najmniej jedną opcję">
 *     <mat-checkbox dsChoice dsColor="primary">Linie 400 kV</mat-checkbox> …
 *   </ds-choice-group>
 *   <ds-choice-group label="Przepisy wykonania lotu"><mat-radio-group …>…</mat-radio-group></ds-choice-group>
 * Wyłączenie grupy (state="disabled") nie wyłącza opcji: ustaw disabled na każdej kontrolce (jak w Figmie).
 * Na ciemnym tle: tone="onColor" (albo atrybut data-ds-tone="onColor" na dowolnym przodku, np. dla samego mat-slide-toggle).
 */
@Component({
  selector: 'ds-choice-group',
  template: `
    <fieldset class="ds-choice-group" [attr.data-ds-state]="state()" [attr.data-ds-tone]="tone() === 'onColor' ? 'onColor' : null" [attr.aria-invalid]="state() === 'error' || null">
      @if (label()) { <legend class="ds-choice-group-label">{{ label() }}</legend> }
      <div class="ds-choice-group-options"><ng-content /></div>
      @if (helper()) { <div class="ds-choice-group-helper" [attr.role]="state() === 'error' ? 'alert' : null">{{ helper() }}</div> }
    </fieldset>`,
})
export class DsChoiceGroup {
  readonly label = input<string>();
  readonly helper = input<string>();
  readonly state = input<'enabled' | 'error' | 'disabled'>('enabled');
  /** tone=onColor: grupa na ciemnym tle (surface/inverse, primary/dark). Ustawia data-ds-tone="onColor" dla całej zawartości. */
  readonly tone = input<'default' | 'onColor'>('default');
}

export interface DsBreadcrumb { label: string; href?: string; icon?: string }

/**
 * breadcrumbs: Angular Material nie ma odpowiednika. Ostatni element = current (aria-current="page").
 * Od 6 poziomów ścieżka zwija się do [pierwszy › … › current]; kliknięcie „…” rozwija (jak MUI maxItems=5).
 */
@Component({
  selector: 'ds-breadcrumbs',
  imports: [MatIcon],
  template: `
    <nav class="ds-breadcrumbs" [attr.aria-label]="ariaLabel()">
      <ol>
        @for (item of visible(); track $index; let last = $last; let first = $first) {
          @if (!first) { <li class="ds-breadcrumbs-separator" aria-hidden="true"><mat-icon>chevron_right</mat-icon></li> }
          <li>
            @if (item === collapsedMarker) {
              <button type="button" class="ds-breadcrumbs-collapsed" (click)="expanded.set(true)" aria-label="Pokaż pełną ścieżkę" aria-expanded="false"><mat-icon>more_horiz</mat-icon></button>
            } @else if (last) {
              <span aria-current="page">@if (item.icon) { <mat-icon>{{ item.icon }}</mat-icon> }{{ item.label }}</span>
            } @else {
              <a [attr.href]="item.href ?? '#'">@if (item.icon) { <mat-icon>{{ item.icon }}</mat-icon> }{{ item.label }}</a>
            }
          </li>
        }
      </ol>
    </nav>`,
})
export class DsBreadcrumbs {
  readonly items = input.required<DsBreadcrumb[]>();
  readonly ariaLabel = input('Ścieżka nawigacji');
  protected readonly expanded = signal(false);
  protected readonly collapsedMarker: DsBreadcrumb = { label: '…' };
  protected readonly visible = computed(() => {
    const all = this.items();
    return all.length > 5 && !this.expanded() ? [all[0], this.collapsedMarker, all[all.length - 1]] : all;
  });
}

type DsPageItem = number | 'start-ellipsis' | 'end-ellipsis';
/** Ten sam algorytm co MUI usePagination (boundaryCount, siblingCount), żeby oba zespoły pokazywały te same numery. */
export function dsPaginationRange(count: number, page: number, boundaryCount = 1, siblingCount = 1): DsPageItem[] {
  const range = (a: number, b: number) => Array.from({ length: Math.max(b - a + 1, 0) }, (_, i) => a + i);
  const startPages = range(1, Math.min(boundaryCount, count));
  const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);
  const siblingsStart = Math.max(Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1), boundaryCount + 2);
  const siblingsEnd = Math.min(Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2), endPages.length > 0 ? endPages[0] - 2 : count - 1);
  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2 ? ['start-ellipsis' as const] : boundaryCount + 1 < count - boundaryCount ? [boundaryCount + 1] : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < count - boundaryCount - 1 ? ['end-ellipsis' as const] : count - boundaryCount > boundaryCount ? [count - boundaryCount] : []),
    ...endPages,
  ];
}

/**
 * pagination: Angular Material nie ma odpowiednika (mat-paginator to inny wzorzec). Numery jak MUI Pagination
 * (boundaryCount 1, siblingCount 1): 1 … 4 5 6 … 10. Poza tabelami; w tabelach paginacja AG Grid.
 *   <ds-pagination [count]="10" [(page)]="page" dsSize="medium" />
 */
@Component({
  selector: 'ds-pagination',
  imports: [MatIcon],
  host: { class: 'ds-pagination', '[attr.data-ds-size]': 'dsSize()' },
  template: `
    <nav [attr.aria-label]="ariaLabel()"><ul>
      @if (showFirstButton()) { <li><button type="button" class="ds-pagination-item ds-pagination-icon" [disabled]="page() <= 1" (click)="page.set(1)" aria-label="Pierwsza strona"><mat-icon>keyboard_double_arrow_left</mat-icon></button></li> }
      <li><button type="button" class="ds-pagination-item ds-pagination-icon" [disabled]="page() <= 1" (click)="page.set(page() - 1)" aria-label="Poprzednia strona"><mat-icon>chevron_left</mat-icon></button></li>
      @for (item of items(); track $index) {
        <li>
          @if (item === 'start-ellipsis' || item === 'end-ellipsis') { <span class="ds-pagination-item ds-pagination-ellipsis" aria-hidden="true">…</span> }
          @else { <button type="button" class="ds-pagination-item" [class.ds-selected]="item === page()" [attr.aria-current]="item === page() ? 'page' : null" (click)="page.set(item)">{{ item }}</button> }
        </li>
      }
      <li><button type="button" class="ds-pagination-item ds-pagination-icon" [disabled]="page() >= count()" (click)="page.set(page() + 1)" aria-label="Następna strona"><mat-icon>chevron_right</mat-icon></button></li>
      @if (showLastButton()) { <li><button type="button" class="ds-pagination-item ds-pagination-icon" [disabled]="page() >= count()" (click)="page.set(count())" aria-label="Ostatnia strona"><mat-icon>keyboard_double_arrow_right</mat-icon></button></li> }
    </ul></nav>`,
})
export class DsPagination {
  readonly count = input.required<number>();
  readonly page = model(1);
  readonly dsSize = input<'small' | 'medium' | 'large'>('medium');
  readonly showFirstButton = input(true, { transform: booleanAttribute });
  readonly showLastButton = input(true, { transform: booleanAttribute });
  readonly ariaLabel = input('Paginacja');
  protected readonly items = computed(() => dsPaginationRange(this.count(), this.page()));
}

let dsNavGroupId = 0;

/**
 * navGroup: rozwijana grupa w mat-nav-list (cdk-accordion, nie mat-expansion-panel). Nagłówek tylko rozwija i zwija.
 * Dzieci: a mat-list-item bez ikony (wcięte do etykiety nagłówka). active = strona aktywna jest w grupie:
 * zwinięty nagłówek dostaje stan activated.
 *   <mat-nav-list>
 *     <ds-nav-group label="Raporty" icon="assessment" [active]="true" [(expanded)]="open">
 *       <a mat-list-item href="/raporty/miesieczne" [activated]="true" aria-current="page"><span matListItemTitle>Miesięczne</span></a>
 *     </ds-nav-group>
 *   </mat-nav-list>
 */
@Component({
  selector: 'ds-nav-group',
  imports: [CdkAccordionModule, MatListModule, MatIcon],
  host: { class: 'ds-nav-group' },
  template: `
    <cdk-accordion-item #item="cdkAccordionItem" [expanded]="expanded()" (expandedChange)="expanded.set($event)">
      <button type="button" mat-list-item class="ds-nav-group-header" [activated]="active() && !item.expanded"
              [attr.aria-expanded]="item.expanded" [attr.aria-controls]="panelId" (click)="item.toggle()">
        @if (icon()) { <mat-icon matListItemIcon>{{ icon() }}</mat-icon> }
        <span matListItemTitle>{{ label() }}</span>
        <mat-icon matListItemMeta class="ds-nav-group-chevron" aria-hidden="true">{{ item.expanded ? 'expand_less' : 'expand_more' }}</mat-icon>
      </button>
      <div class="ds-nav-group-items" role="group" [id]="panelId" [attr.aria-label]="label()" [hidden]="!item.expanded"><ng-content /></div>
    </cdk-accordion-item>`,
})
export class DsNavGroup {
  readonly label = input.required<string>();
  readonly icon = input<string>();
  readonly active = input(false, { transform: booleanAttribute });
  readonly expanded = model(false);
  protected readonly panelId = `ds-nav-group-${dsNavGroupId++}`;
}


// ---------- avatar (w Angular Material go nie ma: komponent własny) ----------
export type DsAvatarSize = 'extraSmall' | 'small' | 'medium' | 'mediumRaised' | 'large';
export type DsBadgeColor = 'error' | 'primary' | 'success' | 'warning' | 'info' | 'neutral';

/** Inicjały: pierwsza litera pierwszego i ostatniego słowa („Anna Maria Kowalska” → „AK”). */
export function dsInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toLocaleUpperCase('pl');
}

/**
 * avatar: fallback jak w Spec — zdjęcie (src, także po błędzie ładowania) → inicjały z name → ikona (domyślnie person).
 * shape circular dla osób, rounded dla obiektów i organizacji. W liście używaj size medium (40).
 *   <ds-avatar name="Anna Kowalska" />
 *   <ds-avatar name="Anna Kowalska" [src]="url" size="small" />
 *   <ds-avatar shape="rounded" icon="factory" />
 *   <ds-avatar name="Anna Kowalska" badge="success" badgeLabel="Dostępna" />
 * decorative: avatar obok widocznej nazwy, ukryty przed czytnikiem ekranu.
 */
@Component({
  selector: 'ds-avatar',
  imports: [MatIcon],
  host: {
    class: 'ds-avatar', '[attr.data-ds-size]': 'size()', '[attr.data-ds-shape]': 'shape()',
    '[attr.role]': 'a11y().role', '[attr.aria-label]': 'a11y().label', '[attr.aria-hidden]': 'a11y().hidden',
  },
  template: `
    <span class="ds-avatar-shape" [class.ds-avatar-image]="showImage()">
      @if (showImage()) { <img [src]="src()" [alt]="name() ?? ''" (error)="failed.set(true)" /> }
      @else if (initials()) { <span class="ds-avatar-initials">{{ initials() }}</span> }
      @else { <mat-icon aria-hidden="true">{{ icon() }}</mat-icon> }
    </span>
    @if (badge()) {
      <span class="ds-avatar-badge" [attr.data-ds-color]="badge()"></span>
      @if (badgeLabel()) { <span class="cdk-visually-hidden">{{ badgeLabel() }}</span> }
    }`,
})
export class DsAvatar {
  readonly name = input<string>();
  readonly src = input<string>();
  readonly icon = input('person');
  readonly size = input<DsAvatarSize>('medium');
  readonly shape = input<'circular' | 'rounded'>('circular');
  readonly badge = input<DsBadgeColor>();
  readonly badgeLabel = input<string>();
  readonly decorative = input(false, { transform: booleanAttribute });
  protected readonly failed = signal(false);
  protected readonly showImage = computed(() => !!this.src() && !this.failed());
  protected readonly initials = computed(() => dsInitials(this.name() ?? ''));
  protected readonly a11y = computed(() => {
    if (this.decorative() || (!this.showImage() && !this.name())) return { role: null, label: null, hidden: 'true' };
    if (this.showImage()) return { role: null, label: null, hidden: null };  // img niesie alt
    return { role: 'img', label: this.name()!, hidden: null };
  });
}

/**
 * badge = matBadge + kolor DS (Angular Material ma tylko primary / accent / warn). Domyślnie error.
 *   <mat-icon matBadge="3" matBadgeDescription="3 nieprzeczytane powiadomienia" dsBadge aria-hidden="false">notifications</mat-icon>
 *   <mat-icon matBadge="•" matBadgeSize="small" dsBadge dsColor="success">…</mat-icon>   kropka (type=dot): treść nie może być pusta (pusty matBadge = ukryty), w small się nie wyświetla
 * Licznik powyżej 99 podawaj jako „99+” (matBadge nie skraca sam).
 */
@Directive({ selector: '[matBadge][dsBadge]', host: { '[attr.data-ds-badge-color]': 'dsColor()' } })
export class DsBadge {
  readonly dsColor = input<DsBadgeColor>('error');
}

// ---------- keyValueRow: lista definicji dl / dt / dd ----------
/**
 * keyValueRow: klucz labelLarge text/secondary po lewej, wartość labelLargeStrong text/primary do prawej, długie wartości się zawijają.
 * Linia border/subtle nad każdym wierszem oprócz pierwszego. Pusta wartość → „Brak” (text/tertiary). Tylko do odczytu.
 *   <dl class="ds-key-value">
 *     <div dsKeyValueRow label="Stacja" value="Mościska 400 kV"></div>
 *     <div dsKeyValueRow label="Uwagi" [value]="null"></div>
 *   </dl>
 * Wartość z własnym znacznikiem (link, chip): sam markup — <div class="ds-key-value-row"><dt>…</dt><dd>…</dd></div>.
 */
@Component({
  selector: 'div[dsKeyValueRow]',
  host: { class: 'ds-key-value-row', '[class.ds-muted]': 'muted()' },
  template: `<dt>{{ label() }}</dt><dd>{{ muted() ? emptyText() : value() }}</dd>`,
})
export class DsKeyValueRow {
  readonly label = input.required<string>();
  readonly value = input<string | number | null | undefined>();
  readonly emptyText = input('Brak');
  protected readonly muted = computed(() => { const v = this.value(); return v === null || v === undefined || v === ''; });
}


// ---------- link: samodzielny odnośnik nawigacyjny (komponent `link` z Figmy) ----------
export type DsLinkStyle = 'primary' | 'dark' | 'inverse' | 'error' | 'success' | 'info' | 'warning';

/**
 * link: typography/button/small, {style}/main → hover {style}/solid/hover, bez podkreślenia; iconStart 20, iconEnd 16; disabled = opacity/36;
 * loading = obracająca się ikona zamiast etykiety. Link w treści akapitu i tableLink to <a class="ds-link"> — nie ten komponent.
 *   <a dsLink href="/raporty" iconEnd="chevron_right">Zobacz szczegóły</a>
 *   <a dsLink href="https://pse.pl" external>Dokumentacja</a>          open_in_new + nowa karta
 *   <a dsLink dsStyle="error" routerLink="/konto/usun">Usuń konto</a>
 *   <a dsLink href="/" iconStart="home" aria-label="Strona główna"></a>     label=off
 */
@Component({
  selector: 'a[dsLink]',
  imports: [MatIcon],
  host: {
    class: 'ds-standalone-link', '[attr.data-ds-style]': 'dsStyle()',
    '[class.ds-disabled]': 'disabled()', '[attr.aria-disabled]': 'disabled() || null', '[attr.tabindex]': 'disabled() ? -1 : null',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.target]': "external() ? '_blank' : null", '[attr.rel]': "external() ? 'noopener noreferrer' : null",
  },
  template: `
    @if (loading()) { <mat-icon class="ds-link-icon-start ds-link-spinner" aria-hidden="true">rotate_right</mat-icon> }
    @else if (iconStart()) { <mat-icon class="ds-link-icon-start" aria-hidden="true">{{ iconStart() }}</mat-icon> }
    <span class="ds-link-label" [class.cdk-visually-hidden]="loading()"><ng-content /></span>
    @if (!loading() && (iconEnd() || external())) { <mat-icon class="ds-link-icon-end" aria-hidden="true">{{ iconEnd() || 'open_in_new' }}</mat-icon> }
    @if (external()) { <span class="cdk-visually-hidden"> (otwiera się w nowej karcie)</span> }`,
})
export class DsLink {
  readonly dsStyle = input<DsLinkStyle>('primary');
  readonly iconStart = input<string>();
  readonly iconEnd = input<string>();
  readonly external = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
}

export type DsAlertSeverity = 'success' | 'info' | 'warning' | 'error';

/**
 * alert: komunikat inline. Angular Material nie ma odpowiednika (MUI: Alert).
 *   <ds-alert severity="error" variant="filled" title="Nie udało się zapisać" [closable]="true" (closed)="…">
 *     Sprawdź połączenie.
 *     <div dsAlertActions>
 *       <button mat-stroked-button dsButton dsStyle="inverse" dsSize="medium">Zadzwoń</button>
 *     </div>
 *   </ds-alert>
 * Przyciski (actions=oneButton / twoButtons): outlined, medium, style = severity (w filled: inverse); rząd na pełną szerokość.
 * role: alert dla błędów i ostrzeżeń, status dla informacji i potwierdzeń.
 */
@Component({
  selector: 'ds-alert',
  imports: [MatIcon, MatButton, DsButton],
  host: { '[attr.role]': "severity() === 'error' || severity() === 'warning' ? 'alert' : 'status'" },
  template: `
    <div class="ds-alert" [attr.data-ds-severity]="severity()" [attr.data-ds-variant]="variant()">
      <div class="ds-alert-main">
        @if (icon()) { <mat-icon class="ds-alert-icon" aria-hidden="true">{{ icon() }}</mat-icon> }
        <div class="ds-alert-content">
          @if (title()) { <div class="ds-alert-title">{{ title() }}</div> }
          <div class="ds-alert-message"><ng-content /></div>
        </div>
        @if (closable()) {
          <button mat-button dsButton dsIconOnly dsSize="small" class="ds-alert-close" type="button"
            [dsStyle]="variant() === 'filled' ? 'inverse' : severity()" aria-label="Zamknij" (click)="closed.emit()"><mat-icon>close</mat-icon></button>
        }
      </div>
      <div class="ds-alert-actions"><ng-content select="[dsAlertActions]" /></div>
    </div>`,
})
export class DsAlert {
  readonly severity = input<DsAlertSeverity>('info');
  readonly variant = input<'soft' | 'filled' | 'outlined'>('soft');
  readonly title = input<string>();
  readonly closable = input(false, { transform: booleanAttribute });
  /** Ikona severity (Material Icons Round). null = bez ikony; własna ikona: nazwa ligatury. */
  readonly customIcon = input<string | null | undefined>(undefined);
  readonly closed = output<void>();
  protected readonly icon = computed(() => {
    const c = this.customIcon();
    if (c !== undefined) return c;
    return { success: 'check_circle', info: 'info', warning: 'warning', error: 'error' }[this.severity()];
  });
}

/** Ustawienia domyślne zgodne z DS. W app.config.ts: providers: [provideDsMaterial()] */
// ---------- tryb kolorów (od 0.14.0): data-ds-theme na <html> ----------
export type DsColorMode = 'light' | 'dark' | 'system';
export type DsColorScheme = 'light' | 'dark';
/** Klucz w localStorage; ten sam czyta skrypt DS_COLOR_SCHEME_SCRIPT w index.html (bez mignięcia jasnego motywu). */
export const DS_COLOR_MODE_KEY = 'ds-color-mode';
/**
 * Skrypt do <head> w index.html, przed stylami aplikacji: ustawia data-ds-theme, zanim Angular wystartuje.
 *   <script>…treść DS_COLOR_SCHEME_SCRIPT…</script>   (domyślny tryb 'system'; aplikacja tylko jasna nie potrzebuje skryptu)
 */
export const DS_COLOR_SCHEME_SCRIPT =
  `(function(){try{var m=localStorage.getItem('${DS_COLOR_MODE_KEY}')||'system';` +
  `var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);` +
  `document.documentElement.setAttribute('data-ds-theme',d?'dark':'light')}catch(e){}})();`;

/**
 * Tryb kolorów aplikacji: light / dark / system (za ustawieniem systemu, reaguje na jego zmianę bez przeładowania).
 * Wybór zapamiętany w localStorage. Ustawia data-ds-theme na <html>; tokeny --ds-* i motyw Angular Material przełączają się same.
 *   const scheme = inject(DsColorSchemeService); scheme.setMode('dark'); scheme.scheme() // 'light' | 'dark'
 * Aplikacja bez trybu ciemnego nie wstrzykuje usługi: bez atrybutu obowiązuje jasny.
 */
@Injectable({ providedIn: 'root' })
export class DsColorSchemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly media = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
  private readonly systemDark = signal(!!this.media?.matches);
  readonly mode = signal<DsColorMode>(this.read());
  readonly scheme = computed<DsColorScheme>(() => (this.mode() === 'system' ? (this.systemDark() ? 'dark' : 'light') : (this.mode() as DsColorScheme)));

  constructor() {
    const onChange = (e: MediaQueryListEvent) => { this.systemDark.set(e.matches); this.apply(); };
    this.media?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => this.media?.removeEventListener('change', onChange));
    this.apply();
  }
  setMode(mode: DsColorMode): void {
    this.mode.set(mode);
    try { this.doc.defaultView?.localStorage.setItem(DS_COLOR_MODE_KEY, mode); } catch { /* tryb prywatny / brak storage */ }
    this.apply();
  }
  private read(): DsColorMode {
    try { const m = this.doc.defaultView?.localStorage.getItem(DS_COLOR_MODE_KEY); if (m === 'light' || m === 'dark' || m === 'system') return m; } catch { /* brak storage */ }
    return 'system';
  }
  private apply(): void { this.doc.documentElement.setAttribute('data-ds-theme', this.scheme()); }
}

export function provideDsMaterial() {
  return makeEnvironmentProviders([
    // stany to nakładki (hover 8 %, pressed 12 %), bez ripple
    { provide: MAT_RIPPLE_GLOBAL_OPTIONS, useValue: { disabled: true } },
    // textField / select: appearance=outlined; helper nie rezerwuje miejsca pod polem
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic', floatLabel: 'auto' } },
    // switch: kciuk bez ikony
    { provide: MAT_SLIDE_TOGGLE_DEFAULT_OPTIONS, useValue: { hideIcon: true } },
    // toggleButtonGroup: bez znacznika ✓ w wybranym segmencie (wybór niesie kciuk)
    { provide: MAT_BUTTON_TOGGLE_DEFAULT_OPTIONS, useValue: { hideSingleSelectionIndicator: true, hideMultipleSelectionIndicator: true } },
    // select: bez znacznika ✓ przy zaznaczonej opcji (zaznaczenie niesie tło primary/opacity/12, jak w Figmie i MUI)
    { provide: MAT_SELECT_CONFIG, useValue: { hideSingleSelectionIndicator: true } },
    // snackbar: u dołu, na środku, 5 s
    { provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: { duration: 5000, horizontalPosition: 'center', verticalPosition: 'bottom' } },
    // dialog: szerokość do 560, autofokus na pierwszym elemencie, powrót fokusu po zamknięciu
    { provide: MAT_DIALOG_DEFAULT_OPTIONS, useValue: { width: '560px', maxWidth: 'calc(100vw - 32px)', autoFocus: 'first-tabbable', restoreFocus: true, hasBackdrop: true } },
    // ikony: Material Icons Rounded (font „Material Icons Round” musi być załadowany przez aplikację)
    provideAppInitializer(() => {
      inject(MatIconRegistry).setDefaultFontSetClass('material-icons-round');
    }),
  ]);
}

export const DS_MATERIAL = [DsButton, DsChip, DsField, DsChoice, DsToggleGroup, DsChoiceGroup, DsBreadcrumbs, DsAlert, DsCard, DsPagination, DsNavGroup, DsAvatar, DsBadge, DsKeyValueRow, DsLink] as const;
