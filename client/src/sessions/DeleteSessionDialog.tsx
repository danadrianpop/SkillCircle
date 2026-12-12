import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { useState } from 'react';

export type SessionToDelete = {
  id: number;
  title: string;
};

type DeleteSessionDialogProps = {
  session: SessionToDelete;
  onClose: () => void;
  onDeleted: (alreadyDeleted: boolean) => void;
};

export default function DeleteSessionDialog({ session, onClose, onDeleted }: DeleteSessionDialogProps) {
  const [status, setStatus] = useState<'idle' | 'deleting' | 'error'>('idle');
  const isDeleting = status === 'deleting';

  async function handleDelete() {
    if (isDeleting) {
      return;
    }

    setStatus('deleting');
    try {
      const response = await fetch(`/api/sessions/${session.id}`, { method: 'DELETE' });
      if (!response.ok && response.status !== 404) {
        setStatus('error');
        return;
      }

      onDeleted(response.status === 404);
    } catch {
      setStatus('error');
    }
  }

  return (
    <Dialog
      open
      onClose={isDeleting ? undefined : onClose}
      aria-labelledby="delete-session-title"
      aria-describedby="delete-session-description"
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle id="delete-session-title">Delete session?</DialogTitle>
      <DialogContent>
        <DialogContentText id="delete-session-description" sx={{ overflowWrap: 'anywhere' }}>
          Delete “{session.title}” and its agenda? This action is permanent.
        </DialogContentText>
        {status === 'error' && <Alert severity="error" sx={{ mt: 2 }}>We couldn’t delete the session. Try again.</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" disabled={isDeleting} onClick={onClose}>Cancel</Button>
        <Button color="error" variant="contained" loading={isDeleting} onClick={handleDelete}>Delete session</Button>
      </DialogActions>
    </Dialog>
  );
}
