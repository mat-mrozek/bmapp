import type { ReactNode } from 'react';
import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Breadcrumbs, Link, Typography, Divider, SvgIcon } from '@mui/material';
import { P } from './icons';

export const I = ({ n, size }: { n: keyof typeof P; size?: number }) => (
  <SvgIcon sx={size ? { fontSize: size } : undefined}>{P[n].map((d, i) => <path key={i} d={d} />)}</SvgIcon>
);
const nav: [keyof typeof P, string][] = [['home', 'Pulpit'], ['assignment', 'Zlecenia'], ['menuBook', 'LogBook'], ['route', 'Planówka'], ['eventNote', 'Plan pracy'], ['calendar', 'Harmonogram'], ['groups', 'Członkowie załóg'], ['flight', 'Śmigłowce'], ['warehouse', 'Infrastruktura'], ['description', 'Dokumentacja']];

/** Rama aplikacji desktopowej: sidebar (tone=onColor) + main (padding 28/32, odstęp 24) + metadata. */
export function AppShell({ active, crumbs, title, description, children }: {
  active: string; crumbs: { label: string; icon?: keyof typeof P }[]; title: string; description: string; children: ReactNode;
}) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer variant="permanent">
        <Box sx={{ height: 64, p: '8px 8px', display: 'flex', alignItems: 'center' }}>
          {/* pse_logo (znak podstawowy) z biblioteki PSE: na ciemnym tle white, na jasnym default. Sidebar stoi na surface/inverse,
              które w trybie Dark jest jasne, więc wariant logo idzie za atrybutem data-ds-theme. */}
          <Box sx={{ '& img': { height: 48, width: 'auto', display: 'block' }, '& .DsLogo-default': { display: 'none' },
                     '[data-ds-theme="dark"] & .DsLogo-white': { display: 'none' }, '[data-ds-theme="dark"] & .DsLogo-default': { display: 'block' } }}>
            <img className="DsLogo-white" src="/assets/pseLogo.white.svg" alt="Polskie Sieci Elektroenergetyczne" />
            <img className="DsLogo-default" src="/assets/pseLogo.default.svg" alt="Polskie Sieci Elektroenergetyczne" />
          </Box>
        </Box>
        <List component="nav" aria-label="Nawigacja główna">
          {nav.map(([n, l]) => (
            <ListItemButton key={l} selected={l === active} aria-current={l === active ? 'page' : undefined}>
              <ListItemIcon><I n={n} /></ListItemIcon><ListItemText primary={l} />
            </ListItemButton>))}
        </List>
        <Box sx={{ mt: 'auto' }}><Divider />
          <List><ListItemButton><ListItemIcon><I n="account" /></ListItemIcon><ListItemText primary="Anna Kowalska" /><I n="logout" size={20} /></ListItemButton></List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flex: 1, p: '28px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Breadcrumbs>
          {crumbs.slice(0, -1).map(c => <Link key={c.label} href="#">{c.icon && <I n={c.icon} />}{c.label}</Link>)}
          <Typography component="span" aria-current="page" sx={{ display: 'inline-flex', gap: '4px', alignItems: 'center', font: 'inherit' }}>
            {crumbs.at(-1)!.icon && <I n={crumbs.at(-1)!.icon!} />}{crumbs.at(-1)!.label}
          </Typography>
        </Breadcrumbs>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Typography variant="h1" sx={{ marginBottom: 0 }}>{title}</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>{description}</Typography>
        </Box>
        <Box sx={{ flex: 1 }}>{children}</Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Ostatnia aktualizacja: 27.10.2026, 14:32 | Europe/Warsaw</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Wersja systemu 2.4.1</Typography>
        </Box>
      </Box>
    </Box>
  );
}
