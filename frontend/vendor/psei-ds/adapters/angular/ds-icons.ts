/**
 * PSEI Design System – ikony własne (spoza Material Icons) dla Angular Material 0.14.1. Wygenerowane z Figmy, nie edytuj ręcznie.
 * providers: [provideDsIcons()], potem <mat-icon svgIcon="psei:round-helicopter"></mat-icon> (nazwa jak w Figmie).
 * Ikony rejestrowane jako literał SVG: bez HttpClient i bez zależności od ścieżki assets/ w aplikacji.
 */
import { inject, provideEnvironmentInitializer } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatIconRegistry } from '@angular/material/icon';

export const DS_ICONS: Record<string, string> = {
  'psei:round-helicopter': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3H18C18.2652 3 18.5196 3.10536 18.7071 3.29289C18.8946 3.48043 19 3.73478 19 4C19 4.26522 18.8946 4.51957 18.7071 4.70711C18.5196 4.89464 18.2652 5 18 5H4C3.73478 5 3.48043 4.89464 3.29289 4.70711C3.10536 4.51957 3 4.26522 3 4C3 3.73478 3.10536 3.48043 3.29289 3.29289C3.48043 3.10536 3.73478 3 4 3ZM10 5H12V8H10V5ZM7 8H13C13.5304 8 14.0391 8.21071 14.4142 8.58579C14.7893 8.96086 15 9.46957 15 10V14C15 14.5304 14.7893 15.0391 14.4142 15.4142C14.0391 15.7893 13.5304 16 13 16H7C5.93913 16 4.92172 15.5786 4.17157 14.8284C3.42143 14.0783 3 13.0609 3 12C3 10.9391 3.42143 9.92172 4.17157 9.17157C4.92172 8.42143 5.93913 8 7 8ZM7 10C6.73478 10 6.48043 10.1054 6.29289 10.2929C6.10536 10.4804 6 10.7348 6 11V12C6 12.2652 6.10536 12.5196 6.29289 12.7071C6.48043 12.8946 6.73478 13 7 13H10C10.2652 13 10.5196 12.8946 10.7071 12.7071C10.8946 12.5196 11 12.2652 11 12V11C11 10.7348 10.8946 10.4804 10.7071 10.2929C10.5196 10.1054 10.2652 10 10 10H7ZM15 10H19V12H15V10ZM20 7C20.2652 7 20.5196 7.10536 20.7071 7.29289C20.8946 7.48043 21 7.73478 21 8V12C21 12.2652 20.8946 12.5196 20.7071 12.7071C20.5196 12.8946 20.2652 13 20 13C19.7348 13 19.4804 12.8946 19.2929 12.7071C19.1054 12.5196 19 12.2652 19 12V8C19 7.73478 19.1054 7.48043 19.2929 7.29289C19.4804 7.10536 19.7348 7 20 7ZM7 16H9V19H7V16ZM11 16H13V19H11V16ZM5 19H15C15.2652 19 15.5196 19.1054 15.7071 19.2929C15.8946 19.4804 16 19.7348 16 20C16 20.2652 15.8946 20.5196 15.7071 20.7071C15.5196 20.8946 15.2652 21 15 21H5C4.73478 21 4.48043 20.8946 4.29289 20.7071C4.10536 20.5196 4 20.2652 4 20C4 19.7348 4.10536 19.4804 4.29289 19.2929C4.48043 19.1054 4.73478 19 5 19Z"/></svg>',
};

export function provideDsIcons() {
  return provideEnvironmentInitializer(() => {
    const registry = inject(MatIconRegistry), sanitizer = inject(DomSanitizer);
    for (const [name, svg] of Object.entries(DS_ICONS)) {
      const [ns, local] = name.split(':');
      // Literał pochodzi z paczki DS (zaufane źródło), nie z danych użytkownika.
      registry.addSvgIconLiteralInNamespace(ns, local, sanitizer.bypassSecurityTrustHtml(svg));
    }
  });
}
