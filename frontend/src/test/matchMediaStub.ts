/**
 * The system's appearance setting, for tests.
 *
 * jsdom has no `window.matchMedia`, and the theme follows
 * `(prefers-color-scheme: dark)` when nothing is remembered. The stub answers
 * that query from one setting a test can change, and tells every listener
 * when it does, as a browser does when the system switches appearance.
 */
import { act } from '@testing-library/react';

type Listener = (event: MediaQueryListEvent) => void;

let systemDark = false;
const listeners = new Set<Listener>();

function prefersDark(query: string): boolean {
  return /\(prefers-color-scheme:\s*dark\)/.test(query);
}

function mediaQueryList(query: string): MediaQueryList {
  const matches = () => (prefersDark(query) ? systemDark : false);
  const list = {
    media: query,
    get matches() {
      return matches();
    },
    onchange: null,
    addListener: (listener: Listener) => listeners.add(listener),
    removeListener: (listener: Listener) => listeners.delete(listener),
    addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
    dispatchEvent: () => true,
  };
  return list as unknown as MediaQueryList;
}

export function stubMatchMedia(): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: mediaQueryList,
  });
}

/** Set the system's appearance before anything reads it. */
export function setSystemTheme(theme: 'dark' | 'light'): void {
  systemDark = theme === 'dark';
}

/** Switch the system's appearance while the application is open. */
export function switchSystemTheme(theme: 'dark' | 'light'): void {
  setSystemTheme(theme);
  act(() => {
    for (const listener of [...listeners]) {
      listener({
        matches: systemDark,
        media: '(prefers-color-scheme: dark)',
      } as MediaQueryListEvent);
    }
  });
}

/** Back to a system that asks for the light theme, with no one listening. */
export function resetSystemTheme(): void {
  systemDark = false;
  listeners.clear();
}
