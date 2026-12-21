import { createRoot } from 'react-dom/client';
import { ThemeProvider, CssBaseline, Box, Checkbox, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, FormGroup, FormHelperText, ToggleButton, ToggleButtonGroup, Typography, Paper, SvgIcon } from '@mui/material';
import { dsThemeWithDark } from '../../adapters/mui/dsMuiTheme';
const Ico = ({ d }: { d: string }) => <SvgIcon><path d={d} /></SvgIcon>;
const list = 'M3 13h2v-2H3zm0 4h2v-2H3zm0-8h2V7H3zm4 4h14v-2H7zm0 4h14v-2H7zM7 7v2h14V7z';
const grid = 'M3 3v8h8V3zm6 6H5V5h4zm-6 4v8h8v-8zm6 6H5v-4h4zm4-16v8h8V3zm6 6h-4V5h4zm-6 4v8h8v-8zm6 6h-4v-4h4z';
const App = () => (
  <ThemeProvider theme={dsThemeWithDark} defaultMode="light"><CssBaseline />
    <Paper sx={{ m: 4, p: 4, display: 'flex', flexDirection: 'column', gap: 4, width: 1000 }}>
      <Box sx={{ display: 'flex', gap: 5, alignItems: 'center' }} id="sizes">
        {(['small', 'medium', 'large'] as const).map(s => (
          <Box key={s} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Checkbox size={s} /><Checkbox size={s} defaultChecked /><Checkbox size={s} indeterminate /><Checkbox size={s} defaultChecked color="primary" /><Radio size={s} checked /><Radio size={s} checked={false} />
          </Box>))}
      </Box>
      <Box sx={{ display: 'flex', gap: 5 }}>
        <FormControlLabel id="lblS" control={<Checkbox size="small" defaultChecked color="primary" />} label="Small" />
        <FormControlLabel id="lblM" control={<Checkbox defaultChecked color="primary" />} label="Medium" />
        <FormControlLabel id="lblL" control={<Checkbox size="large" defaultChecked color="primary" />} label="Large" />
        <FormControlLabel control={<Checkbox disabled defaultChecked color="primary" />} label="Wyłączony" disabled />
        <FormControlLabel control={<Radio color="primary" checked />} label="Radio" />
      </Box>
      <Box sx={{ display: 'flex', gap: 8 }}>
        <FormControl id="grp">
          <FormLabel>Zakres patrolu</FormLabel>
          <FormGroup>
            <FormControlLabel control={<Checkbox defaultChecked color="primary" />} label="Linie 400 kV" />
            <FormControlLabel control={<Checkbox color="primary" />} label="Linie 220 kV" />
            <FormControlLabel control={<Checkbox color="primary" />} label="Stacje" />
          </FormGroup>
          <FormHelperText>Wybierz co najmniej jedną opcję</FormHelperText>
        </FormControl>
        <FormControl error>
          <FormLabel>Zgody</FormLabel>
          <FormGroup><FormControlLabel control={<Checkbox />} label="Akceptuję regulamin" /></FormGroup>
          <FormHelperText>Zgoda jest wymagana</FormHelperText>
        </FormControl>
        <FormControl>
          <FormLabel id="rg">Przepisy wykonania lotu</FormLabel>
          <RadioGroup aria-labelledby="rg" defaultValue="vfr">
            <FormControlLabel value="vfr" control={<Radio color="primary" />} label="VFR" />
            <FormControlLabel value="ifr" control={<Radio color="primary" />} label="IFR" />
          </RadioGroup>
        </FormControl>
      </Box>
      <Box sx={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        {(['small', 'medium', 'large'] as const).map(s => (
          <ToggleButtonGroup key={s} size={s} value="list" aria-label="Widok" className={'tg-' + s}>
            <ToggleButton value="list"><Ico d={list} />Lista</ToggleButton>
            <ToggleButton value="grid"><Ico d={grid} />Kafelki</ToggleButton>
            <ToggleButton value="map" disabled>Mapa</ToggleButton>
          </ToggleButtonGroup>))}
      </Box>
    </Paper>
  </ThemeProvider>);
createRoot(document.getElementById('root')!).render(<App />);
