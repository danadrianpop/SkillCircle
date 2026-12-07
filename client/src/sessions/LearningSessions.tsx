import { Alert, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import CreateSessionForm from './CreateSessionForm';
import SessionList from './SessionList';

export default function LearningSessions() {
  const [formStatus, setFormStatus] = useState<'closed' | 'open' | 'created'>('closed');
  const [listVersion, setListVersion] = useState(0);

  function handleCreated() {
    setFormStatus('created');
    setListVersion((version) => version + 1);
  }

  return (
    <Stack
      component="section"
      aria-labelledby="learning-sessions-heading"
      spacing={2.5}
      sx={{ pt: 3, borderTop: '1px solid #c8d0c4' }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
        <Typography component="h2" id="learning-sessions-heading" variant="h5" sx={{ fontWeight: 700 }}>
          Learning sessions
        </Typography>
        {formStatus !== 'open' && (
          <Button variant="contained" onClick={() => setFormStatus('open')} sx={{ bgcolor: '#19382c', flexShrink: 0 }}>
            New session
          </Button>
        )}
      </Stack>

      {formStatus === 'open' && (
        <CreateSessionForm onCancel={() => setFormStatus('closed')} onCreated={handleCreated} />
      )}
      {formStatus === 'created' && <Alert severity="success" role="status">Session created.</Alert>}

      <SessionList refreshVersion={listVersion} />
    </Stack>
  );
}
