/**
 * PSEI Design System – tableOverlay 0.14.0: komunikat w miejscu wierszy AG Grid (loading, noData, noResults, error).
 * Komponent w czystym JS (interfejs IOverlayComp), więc ten sam plik działa w React i w Angularze. Style: dsGrid.css.
 *
 *   React:   <AgGridReact overlayComponent={DsGridOverlay} activeOverlay={error ? DsGridErrorOverlay : undefined} … />
 *   Angular: <ag-grid-angular [overlayComponent]="DsGridOverlay" [activeOverlay]="error ? DsGridErrorOverlay : undefined" … />
 *
 * Mapowanie stanów AG Grid na warianty z Figmy:
 *   loading (rowData jeszcze nie ma albo loading=true)  → loading  (linearProgress indeterminate)
 *   noRows (pusta rowData)                              → noData   (ikona inbox)
 *   noMatchingRows (filtr / Quick Filter nic nie zwrócił) → noResults (ikona search_off)
 *   activeOverlay = DsGridErrorOverlay (błąd pobrania)  → error    (ikona error, error/main)
 * Teksty domyślne po polsku; własne przez overlayComponentParams, np.
 *   overlayComponentParams={{ noRows: { title: 'Brak zgłoszeń', message: 'Nowe zgłoszenia pojawią się tutaj.' } }}
 */
import type { IOverlayComp, IOverlayParams } from 'ag-grid-community';

export type DsGridOverlayType = 'loading' | 'noData' | 'noResults' | 'error';
export interface DsGridOverlayText { title?: string; message?: string }
/** overlayComponentParams: klucze jak w AG Grid (loading, noRows, noMatchingRows) plus error i exporting. */
export interface DsGridOverlayParams { loading?: DsGridOverlayText; noRows?: DsGridOverlayText; noMatchingRows?: DsGridOverlayText; exporting?: DsGridOverlayText; error?: DsGridOverlayText }

export const dsGridOverlayText: Record<DsGridOverlayType | 'exporting', Required<DsGridOverlayText>> = {
  loading: { title: 'Ładowanie danych…', message: 'To może potrwać kilka sekund.' },
  exporting: { title: 'Eksportowanie danych…', message: 'To może potrwać kilka sekund.' },
  noData: { title: 'Brak danych', message: 'Nie ma jeszcze rekordów do wyświetlenia.' },
  noResults: { title: 'Brak wyników', message: 'Zmień wyszukiwane hasło lub filtr.' },
  error: { title: 'Nie udało się wczytać danych', message: 'Odśwież stronę. Jeśli problem się powtórzy, skontaktuj się z administratorem.' },
};

// Material Icons Rounded, jak w Figmie: ic:round-inbox, ic:round-search-off, ic:round-error
const ICONS: Record<'noData' | 'noResults' | 'error', string> = {
  noData: '<path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 5V14H15.44C15.08 14 14.76 14.19 14.58 14.5C14.06 15.4 13.11 16 12 16C10.89 16 9.94 15.4 9.42 14.5C9.33274 14.3489 9.20746 14.2232 9.05658 14.1355C8.90571 14.0478 8.73451 14.0011 8.56 14H5V5H19Z"/>',
  noResults: '<path d="M15.5 14H14.71L14.43 13.73C15.0549 13.004 15.5117 12.1488 15.7675 11.2256C16.0234 10.3025 16.072 9.33418 15.91 8.39002C15.44 5.61002 13.12 3.40002 10.33 3.05002C9.45603 2.93756 8.56833 3.00425 7.72098 3.24602C6.87363 3.4878 6.0844 3.89959 5.40137 4.4563C4.71835 5.01301 4.15585 5.70298 3.74815 6.48415C3.34045 7.26533 3.0961 8.12134 3.02999 9.00002H5.04999C5.28999 6.88002 6.96999 5.20002 9.10999 5.02002C11.65 4.80002 14 6.95002 14 9.50002C14 11.99 11.99 14 9.49999 14C9.32999 14 9.16999 13.97 8.99999 13.95V15.97L9.00999 15.98C10.81 16.11 12.48 15.51 13.73 14.43L14 14.71V15.5L18.25 19.75C18.66 20.16 19.33 20.16 19.74 19.75C20.15 19.34 20.15 18.67 19.74 18.26L15.5 14Z"/><path d="M6.11999 11.17L3.99999 13.29L1.87999 11.17C1.67999 10.97 1.36999 10.97 1.16999 11.17C0.969989 11.37 0.969989 11.68 1.16999 11.88L3.28999 14L1.16999 16.12C0.969989 16.32 0.969989 16.63 1.16999 16.83C1.36999 17.03 1.67999 17.03 1.87999 16.83L3.99999 14.71L6.11999 16.83C6.31999 17.03 6.62999 17.03 6.82999 16.83C7.02999 16.63 7.02999 16.32 6.82999 16.12L4.70999 14L6.82999 11.88C7.02999 11.68 7.02999 11.37 6.82999 11.17C6.73448 11.0785 6.60729 11.0274 6.47499 11.0274C6.34269 11.0274 6.2155 11.0785 6.11999 11.17Z"/>',
  error: '<path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 13C11.45 13 11 12.55 11 12V8C11 7.45 11.45 7 12 7C12.55 7 13 7.45 13 8V12C13 12.55 12.55 13 12 13ZM13 17H11V15H13V17Z"/>',
};

type Params = IOverlayParams & DsGridOverlayParams;

export class DsGridOverlay implements IOverlayComp {
  protected gui!: HTMLElement;

  /** Wariant z Figmy dla stanu AG Grid. Podklasa może go wymusić (DsGridErrorOverlay). */
  protected variant(params: Params): { type: DsGridOverlayType; text: Required<DsGridOverlayText> } {
    const t = params.overlayType;
    if (t === 'noMatchingRows') return { type: 'noResults', text: { ...dsGridOverlayText.noResults, ...params.noMatchingRows } };
    if (t === 'noRows') return { type: 'noData', text: { ...dsGridOverlayText.noData, ...params.noRows } };
    if (t === 'exporting') return { type: 'loading', text: { ...dsGridOverlayText.exporting, ...params.exporting } };
    return { type: 'loading', text: { ...dsGridOverlayText.loading, ...params.loading } };
  }

  init(params: Params): void {
    this.gui = document.createElement('div');
    this.render(params);
  }

  refresh(params: Params): void {
    this.render(params);
  }

  getGui(): HTMLElement {
    return this.gui;
  }

  private render(params: Params): void {
    const { type, text } = this.variant(params);
    const el = this.gui;
    el.className = 'ds-grid-overlay';
    el.dataset.dsOverlay = type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.replaceChildren();
    if (type === 'loading') {
      const track = document.createElement('div');
      track.className = 'ds-grid-overlay-progress';
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-label', text.title);
      track.appendChild(document.createElement('div')).className = 'ds-grid-overlay-progress-bar';
      el.appendChild(track);
    } else {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'ds-grid-overlay-icon');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = ICONS[type];
      el.appendChild(svg);
    }
    const title = el.appendChild(document.createElement('div'));
    title.className = 'ds-grid-overlay-title';
    title.textContent = text.title;
    if (text.message) {
      const message = el.appendChild(document.createElement('div'));
      message.className = 'ds-grid-overlay-message';
      message.textContent = text.message;
    }
  }
}

/** Błąd pobrania danych: activeOverlay = DsGridErrorOverlay (AG Grid nie ma własnego stanu błędu). */
export class DsGridErrorOverlay extends DsGridOverlay {
  protected override variant(params: Params) {
    return { type: 'error' as const, text: { ...dsGridOverlayText.error, ...params.error } };
  }
}
