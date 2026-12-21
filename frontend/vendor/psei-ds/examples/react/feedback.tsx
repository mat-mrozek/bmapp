import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { ThemeProvider, CssBaseline, Box, Alert, AlertTitle, Button, Snackbar, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Typography } from '@mui/material';
import { dsThemeWithDark } from '../../adapters/mui/dsMuiTheme';
import { DsAlertActions } from '../../adapters/mui/DsAlertActions';

const sev = ['success', 'info', 'warning', 'error'] as const;
const App = () => {
  const [open, setOpen] = useState(location.hash !== '#nodialog');
  return (
    <ThemeProvider theme={dsThemeWithDark} defaultMode="light"><CssBaseline />
      <Box sx={{ p: 4, display: 'grid', gridTemplateColumns: 'repeat(3, 358px)', gap: 3, alignItems: 'start' }}>
        {sev.map(s => (
          <Alert key={s} severity={s} onClose={() => {}}><AlertTitle>Tytuł komunikatu</AlertTitle>Treść komunikatu w dwóch liniach, żeby było widać zawijanie.</Alert>
        ))}
        <Alert severity="warning" variant="outlined"><AlertTitle>Outlined</AlertTitle>Obrys w kolorze severity, tło surface/default.</Alert>
        <Alert severity="error" variant="filled" onClose={() => {}}>
          <AlertTitle>Nie udało się zapisać wpisu</AlertTitle>
          Sprawdź połączenie i spróbuj ponownie.
          <DsAlertActions withClose>
            <Button variant="outlined" color="inverse" size="medium">Spróbuj ponownie</Button>
            <Button variant="outlined" color="inverse" size="medium">Zadzwoń</Button>
          </DsAlertActions>
        </Alert>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Bez tytułu:</Typography>
        <Alert severity="info">Krótka informacja bez tytułu.</Alert>
      </Box>
      <Snackbar open message="Zapisano szkic wpisu" autoHideDuration={null}
        action={<Button color="inverse" variant="text" size="small">Cofnij</Button>} />
      <Dialog open={open} onClose={() => setOpen(false)} hideBackdrop={false}>
        <DialogTitle>Usunąć wpis?</DialogTitle>
        <DialogContent><DialogContentText>Wpis z 27.10.2026 zostanie usunięty z LogBooka. Tej operacji nie można cofnąć.</DialogContentText></DialogContent>
        <DialogActions>
          <Button variant="text" size="medium" onClick={() => setOpen(false)}>Anuluj</Button>
          <Button variant="contained" color="error" size="medium">Usuń</Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>);
};
createRoot(document.getElementById('root')!).render(<App />);
