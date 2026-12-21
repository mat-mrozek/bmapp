import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router';
// Self-hosted: the deployment is on-premise and cannot assume a font CDN is
// reachable. Plus Jakarta Sans in the weights the design system sets; the
// static package rather than the variable one, because its family name is the
// one the design system's --ds-fontFamily token names. JetBrains Mono at 500
// and 600 as well as the design system's 400, for the pages that have not
// moved yet and set their monospace labels bold.
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
// The design system's tokens (both themes) and type classes, then the
// application's own tokens, then the styling of the pages not yet moved.
import '../vendor/psei-ds/css/ds.desktop.css';
import '../vendor/psei-ds/css/typography.css';
import './ds/tokens.css';
import './styles/theme.css';
import { App } from './App';
// Imported for the side effect of initialising i18next before the first render.
import './i18n';
import { ThemeProvider } from './theme/ThemeProvider';

const queryClient = new QueryClient();

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root container is missing from index.html');
}

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
