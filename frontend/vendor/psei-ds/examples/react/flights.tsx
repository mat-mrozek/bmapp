import { createRoot } from 'react-dom/client';
import { ThemeProvider, CssBaseline, Box, Link, Chip } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, type ColDef } from 'ag-grid-community';
import { AllEnterpriseModule } from 'ag-grid-enterprise';
import { AG_GRID_LOCALE_PL } from '@ag-grid-community/locale';
import { dsThemeWithDark } from '../../adapters/mui/dsMuiTheme';
import { DsIconButton } from '../../adapters/mui/DsIconButton';
import { dsGridTheme, dsColumnTypes, dsDefaultColDef } from '../../adapters/agGrid/dsGridTheme';
import { AppShell, I } from './shell';
ModuleRegistry.registerModules([AllEnterpriseModule]);

const status = { 'W przygotowaniu': 'primary', 'Wysłane': 'neutral', 'Zatwierdzone': 'success' } as const;
const rows = [
  ['001/Z/2025', '2025-01-19', 'Anna Kowalska', 'POLe57520mu494', 'W przygotowaniu', 'delete'],
  ['002/Z/2025', '2025-06-14', 'Jan Nowak', 'POLf45890vl490', 'W przygotowaniu', 'delete'],
  ['003/Z/2025', '2025-03-17', 'Piotr Wiśniewski', 'POLf67170mw856', 'Wysłane', 'deleteOff'],
  ['004/Z/2025', '2025-12-16', 'Michał Kowalczyk', 'POLm86254cr173', 'Wysłane', 'deleteOff'],
  ['005/Z/2025', '2025-12-09', 'Katarzyna Wójcik', 'POLw93044uw895', 'Zatwierdzone', 'archive'],
  ['006/Z/2025', '2025-09-21', 'Małgorzata Kamińska', 'POLr15340hl206', 'Zatwierdzone', 'archive'],
].map(([no, date, author, craft, st, act]) => ({ no, date, author, craft, unit: 'PK', status: st, act }));

const cols: ColDef[] = [
  { headerName: '', width: 80, sortable: false, filter: false, floatingFilter: false,
    headerComponent: () => <DsIconButton size="extraSmall" variant="outlined" aria-label="Odśwież" icon={<I n="refresh" />} />,
    cellRenderer: (p: any) => (
      <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center', height: '100%' }}>
        <DsIconButton size="extraSmall" variant="outlined" aria-label="Podgląd" icon={<I n="visibility" />} />
        <DsIconButton size="extraSmall" variant="outlined" aria-label={p.data.act === 'archive' ? 'Archiwizuj' : 'Usuń'} disabled={p.data.act === 'deleteOff'} icon={<I n={p.data.act === 'archive' ? 'archive' : 'delete'} />} />
      </Box>) },
  { field: 'no', headerName: 'Numer', type: 'dsText', width: 135, cellRenderer: (p: any) => <Link underline="always" href="#">{p.value}</Link> },
  { field: 'date', headerName: 'Data ważności', type: 'dsDate', width: 155 },
  { field: 'author', headerName: 'Sporządził', type: 'dsText', width: 190 },
  { field: 'craft', headerName: 'Statek powietrzny', type: 'dsSet', width: 190 },
  { field: 'unit', headerName: 'Jednostka zlecająca', type: 'dsSet', width: 197 },
  { field: 'status', headerName: 'Status', type: 'dsSet', flex: 1, sort: 'asc',
    cellRenderer: (p: any) => <Chip size="small" variant="soft" color={status[p.value as keyof typeof status]} label={p.value} /> },
];

const App = () => (
  <ThemeProvider theme={dsThemeWithDark} defaultMode="light"><CssBaseline />
    <AppShell active="Zlecenia" crumbs={[{ label: 'Pulpit', icon: 'home' }, { label: 'Zlecenia', icon: 'assignment' }]}
      title="Zlecenia na lot" description="Przeglądaj zlecenia na lot i sprawdzaj ich aktualny status.">
      <div style={{ height: 432 }}>
        <AgGridReact theme={dsGridTheme} rowData={rows} columnDefs={cols} columnTypes={dsColumnTypes} localeText={AG_GRID_LOCALE_PL}
          defaultColDef={{ ...dsDefaultColDef, floatingFilter: true }} pagination paginationPageSize={10} paginationPageSizeSelector={false} />
      </div>
    </AppShell>
  </ThemeProvider>);
createRoot(document.getElementById('root')!).render(<App />);
