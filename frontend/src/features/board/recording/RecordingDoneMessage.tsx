/**
 * What the board says after "Done" in the recording view: how many values were
 * recorded and how many are still missing, with the way back. It arrives in
 * the location state, which the browser keeps across a reload, so it is taken
 * out of the history entry once read.
 */
import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import { recordingPath, type RecordingDone } from './recordingLinks';

export function RecordingDoneMessage({ teamId }: { teamId: string }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { recordingDone?: RecordingDone } | null;
  const carried = state?.recordingDone;
  const [done] = useState(carried);
  const [open, setOpen] = useState(done !== undefined);
  useEffect(() => {
    if (!carried) return;
    const rest = { ...state };
    delete rest.recordingDone;
    void navigate(location, { replace: true, state: rest });
  }, [carried, state, location, navigate]);

  if (!done) return null;
  return (
    <Snackbar
      open={open}
      onClose={(_, why) => {
        // A click on the board is the next thing to do, not a wish to dismiss it.
        if (why !== 'clickaway') setOpen(false);
      }}
      message={[
        t('recording.finished', { count: done.recorded }),
        done.missing > 0
          ? t('recording.stillMissing', { count: done.missing })
          : t('recording.nothingMissing'),
      ].join(' ')}
      action={
        done.missing > 0 && (
          <Button
            component={RouterLink}
            to={recordingPath(teamId, done.meetingId)}
            color="inverse"
            variant="text"
            size="small"
          >
            {t('recording.goBack')}
          </Button>
        )
      }
    />
  );
}
