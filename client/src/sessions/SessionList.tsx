import { Alert, Box, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { formatDuration } from './sessionDuration';

type LearningSession = {
  id: number;
  title: string;
  description: string;
  startsAtUtc: string;
  durationMinutes: number;
  agenda?: string | null;
};

type SessionListState =
  | { status: 'loading' }
  | { status: 'loaded'; sessions: LearningSession[] }
  | { status: 'error' };

const sessionDate = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const sessionTime = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZoneName: 'short',
});

export default function SessionList({ refreshVersion }: { refreshVersion: number }) {
  const [state, setState] = useState<SessionListState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadSessions() {
      try {
        const response = await fetch('/api/sessions', { signal: controller.signal });
        if (!response.ok) {
          throw new Error('Session request failed.');
        }

        const sessions: LearningSession[] = await response.json();
        if (!controller.signal.aborted) {
          setState({ status: 'loaded', sessions });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      }
    }

    void loadSessions();
    return () => controller.abort();
  }, [refreshVersion]);

  if (state.status === 'loading') {
    return <Typography role="status">Loading sessions…</Typography>;
  }

  if (state.status === 'error') {
    return <Alert severity="error">We couldn’t load the sessions. Try refreshing the page.</Alert>;
  }

  if (state.sessions.length === 0) {
    return <Typography role="status">No learning sessions are scheduled yet.</Typography>;
  }

  return (
    <Box
      component="ul"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
        gap: 2,
        listStyle: 'none',
        m: 0,
        p: 0,
      }}
    >
      {state.sessions.map((session) => {
        const startsAt = new Date(session.startsAtUtc);

        return (
          <Paper
            key={session.id}
            component="li"
            variant="outlined"
            sx={{ p: 3, borderRadius: 2, borderColor: '#c8d0c4', bgcolor: '#fffcf5', color: 'inherit' }}
          >
            <Stack spacing={2} sx={{ height: '100%' }}>
              <Typography component="time" dateTime={session.startsAtUtc} variant="body2" sx={{ fontWeight: 700 }}>
                {sessionDate.format(startsAt)}
              </Typography>
              <Stack spacing={1} sx={{ flexGrow: 1 }}>
                <Typography component="h3" variant="h6" sx={{ lineHeight: 1.3, fontWeight: 700, overflowWrap: 'anywhere' }}>
                  {session.title}
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{session.description}</Typography>
              </Stack>
              <Typography variant="body2" sx={{ pt: 1.5, borderTop: '1px solid #c8d0c4' }}>
                {sessionTime.format(startsAt)} · {formatDuration(session.durationMinutes)}
              </Typography>
              {session.agenda && (
                <Box component="details">
                  <Typography component="summary" variant="body2" sx={{ cursor: 'pointer', fontWeight: 700 }}>
                    View agenda
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {session.agenda}
                  </Typography>
                </Box>
              )}
            </Stack>
          </Paper>
        );
      })}
    </Box>
  );
}
