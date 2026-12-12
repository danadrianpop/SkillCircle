import { HubConnectionBuilder, HubConnectionState, type HubConnection } from '@microsoft/signalr';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import CreateSessionForm from './CreateSessionForm';
import DeleteSessionDialog, { type SessionToDelete } from './DeleteSessionDialog';
import SessionList from './SessionList';

export default function LearningSessions() {
  const [formStatus, setFormStatus] = useState<'closed' | 'open' | 'created'>('closed');
  const [listVersion, setListVersion] = useState(0);
  const [sessionToDelete, setSessionToDelete] = useState<SessionToDelete | null>(null);
  const connectionRef = useRef<HubConnection | null>(null);

  useEffect(() => {
    const connection = new HubConnectionBuilder()
      .withUrl('/api/sessions/hub')
      .withAutomaticReconnect()
      .build();
    connectionRef.current = connection;

    function refreshSessions() {
      if (connectionRef.current === connection) {
        setListVersion((version) => version + 1);
      }
    }

    connection.on('SessionCreated', refreshSessions);
    connection.on('SessionDeleted', refreshSessions);
    connection.onreconnected(refreshSessions);
    void connection.start().then(refreshSessions).catch((error: unknown) => {
      if (connectionRef.current === connection) {
        console.warn('Could not connect to live session updates.', error);
      }
    });

    return () => {
      connectionRef.current = null;
      void connection.stop();
    };
  }, []);

  function refreshAfterChange(forceRefresh = false) {
    if (forceRefresh || connectionRef.current?.state !== HubConnectionState.Connected) {
      setListVersion((version) => version + 1);
    }
  }

  function handleCreated() {
    setFormStatus('created');
    refreshAfterChange();
  }

  function handleDeleted(alreadyDeleted: boolean) {
    setSessionToDelete(null);
    setFormStatus((status) => status === 'created' ? 'closed' : status);
    refreshAfterChange(alreadyDeleted);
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

      <SessionList refreshVersion={listVersion} onDelete={setSessionToDelete} />
      {sessionToDelete && (
        <DeleteSessionDialog
          session={sessionToDelete}
          onClose={() => setSessionToDelete(null)}
          onDeleted={handleDeleted}
        />
      )}
    </Stack>
  );
}
