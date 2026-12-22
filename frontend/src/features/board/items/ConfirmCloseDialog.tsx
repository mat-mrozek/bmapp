import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

/** "This will be archived": asked before an item chosen from a list reaches `act`. */
export function ConfirmCloseDialog({
  summary,
  pending = false,
  error,
  onConfirm,
  onClose,
}: {
  summary: string;
  pending?: boolean;
  error?: string | undefined;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const headingId = useId();
  return (
    <Dialog open onClose={onClose} aria-labelledby={headingId}>
      <DialogTitle id={headingId}>{t('items.confirmCloseHeading')}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t('items.confirmCloseBody', { summary })}</DialogContentText>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button variant="text" color="dark" size="medium" onClick={onClose}>
          {t('items.confirmBack')}
        </Button>
        <Button variant="contained" size="medium" disabled={pending} onClick={onConfirm}>
          {t('items.confirmClose')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
