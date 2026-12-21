import { createRoot } from 'react-dom/client';
import { ThemeProvider, CssBaseline, Box, Paper, Typography, TextField, MenuItem, Switch, FormControlLabel, Divider, Button } from '@mui/material';
import { dsThemeWithPickersAndDark } from '../../adapters/mui/dsMuiPickers';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import 'dayjs/locale/pl';
dayjs.extend(utc);
dayjs.extend(timezone);
import { DsIconButton } from '../../adapters/mui/DsIconButton';
import { AppShell, I } from './shell';

/** select = TextField select (wartość + etykieta w wycięciu obrysu, menu menuSize=medium) */
const Sel = ({ label, value, opts = value ? [value] : [] }: { label: string; value?: string; opts?: string[] }) => (
  <TextField select label={label} defaultValue={value ?? ''} fullWidth>
    {opts.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
  </TextField>
);

const Row = ({ children }: { children: React.ReactNode }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', alignItems: 'start' }}>{children}</Box>
);
const Section = ({ title }: { title: string }) => <Typography variant="h3" component="h2">{title}</Typography>;

const App = () => (
  <ThemeProvider theme={dsThemeWithPickersAndDark} defaultMode="light"><CssBaseline /><LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pl">
    <AppShell active="LogBook" crumbs={[{ label: 'Pulpit', icon: 'home' }, { label: 'LogBook' }, { label: 'Nowy wpis' }]}
      title="Nowy wpis do LogBooka" description="Uzupełnij dane lotu, przebieg operacji i skład załogi. Pola oznaczone * są obowiązkowe.">
      <Paper component="form" sx={{ p: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Section title="Dane lotu" />
        <Row>
          <Sel label="Numer zlecenia na lot" value="005/Z/2025" />
          <Sel label="Pozycja planu lotu" value="Poz. 3 · patrol linii" />
          <Sel label="Statek powietrzny *" value="SP-HXA" />
          <DatePicker label="Data lotu *" defaultValue={dayjs('2026-10-27')} />
        </Row>
        <FormControlLabel control={<Switch defaultChecked />} label="Lot zrealizowany zgodnie z planem" sx={{ alignSelf: 'flex-start' }} />
        <Row>
          <Sel label="Podmiot zlecający *" value="PSE S.A." />
          <Sel label="Jednostka zlecająca *" value="PK" />
          <Sel label="Typ lotu *" value="Patrol linii" />
          <Sel label="Przepisy wykonania lotu *" value="VFR" />
        </Row>
        <Divider />
        <Section title="Zakres zadania" />
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Sel label="Pozycja w harmonogramie" opts={['Poz. 1', 'Poz. 2']} />
          <TextField label="Zadanie inwestycyjne" />
        </Box>
        <Sel label="Obiekty podlegające patrolowaniu" opts={['Linia 400 kV Kozienice–Ołtarzew']} />
        <TextField label="Uwagi" placeholder="Dodatkowe informacje o locie" multiline rows={4} size="large" slotProps={{ inputLabel: { shrink: true } }} />
        <Divider />
        <Section title="Przebieg operacji lotniczej" />
        <Row>
          <TextField label="Miejsce startu *" defaultValue="Baza Warszawa-Babice" />
          {/* czas w UTC: timezone="UTC" */}
          <TimePicker label="Start (UTC) *" timezone="UTC" defaultValue={dayjs.utc('2026-10-27T09:00:00Z')} />
          <TextField label="Miejsce lądowania *" defaultValue="Baza Warszawa-Babice" />
          <TimePicker label="Lądowanie (UTC) *" timezone="UTC" />
        </Row>
        <Row>
          <TextField label="Czas lotu" defaultValue="01:45" disabled helperText="Liczony z godzin startu i lądowania" />
          <TextField label="Lądowania w dzień" type="number" />
          <TextField label="Lądowania w nocy" type="number" />
        </Row>
        <Row>
          <TextField label="Pozostało paliwa (l) *" type="number" />
          <TextField label="Stan licznika (h) *" type="number" />
        </Row>
        <Divider />
        <Section title="Załoga na pokładzie" />
        {[['Pilot dowódca', 'Jan Nowak'], ['Obserwator', 'Piotr Wiśniewski']].map(([f, m]) => (
          <Row key={f}>
            <Sel label="Funkcja *" value={f} />
            <Sel label="Członek załogi *" value={m} />
            <Box><DsIconButton size="medium" variant="text" color="dark" aria-label="Usuń członka załogi" icon={<I n="deleteOutline" />} /></Box>
          </Row>
        ))}
        <Button variant="outlined" size="medium" startIcon={<I n="add" />} sx={{ alignSelf: 'flex-start' }}>Dodaj członka załogi</Button>
        <Divider />
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button variant="text" color="dark" size="medium">Anuluj</Button>
          <Button variant="contained" size="medium" type="submit">Zapisz wpis</Button>
        </Box>
      </Paper>
    </AppShell>
  </LocalizationProvider></ThemeProvider>);
createRoot(document.getElementById('root')!).render(<App />);
