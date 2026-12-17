import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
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
  | { status: 'loaded'; sessions: LearningSession[]; loadedAt: number }
  | { status: 'error' };

type SessionListProps = {
  refreshVersion: number;
  onDelete: (session: LearningSession) => void;
};

type SessionCardsProps = {
  sessions: LearningSession[];
  onDelete: SessionListProps['onDelete'];
  inProgressAt?: number;
};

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

export default function SessionList({ refreshVersion, onDelete }: SessionListProps) {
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
          setState({ status: 'loaded', sessions, loadedAt: Date.now() });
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

  const currentAndUpcoming: LearningSession[] = [];
  const past: LearningSession[] = [];
  for (const session of state.sessions) {
    const endsAt = Date.parse(session.startsAtUtc) + session.durationMinutes * 60_000;
    if (endsAt <= state.loadedAt) {
      past.push(session);
    } else {
      currentAndUpcoming.push(session);
    }
  }
  past.reverse();

  return (
    <Stack spacing={3} useFlexGap>
      <Stack component="section" aria-labelledby="current-sessions-heading" spacing={1.5}>
        <Typography component="h3" id="current-sessions-heading" variant="h6" fontWeight={700}>
          Current &amp; upcoming
        </Typography>
        {currentAndUpcoming.length > 0 ? (
          <SessionCards sessions={currentAndUpcoming} onDelete={onDelete} inProgressAt={state.loadedAt} />
        ) : (
          <Typography role="status">No current or upcoming sessions.</Typography>
        )}
      </Stack>
      {past.length > 0 && (
        <Accordion
          disableGutters
          variant="outlined"
          slotProps={{ transition: { unmountOnExit: true } }}
          sx={{ borderColor: '#c8d0c4', bgcolor: '#fffcf5', '&::before': { display: 'none' } }}
        >
          <AccordionSummary
            id="past-sessions-heading"
            aria-controls="past-sessions-content"
            expandIcon={<span aria-hidden="true">⌄</span>}
          >
            <Typography component="span" fontWeight={700}>Past sessions ({past.length})</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <SessionCards sessions={past} onDelete={onDelete} />
          </AccordionDetails>
        </Accordion>
      )}
    </Stack>
  );
}

function SessionCards({ sessions, onDelete, inProgressAt }: SessionCardsProps) {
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
      {sessions.map((session) => {
        const startsAt = new Date(session.startsAtUtc);
        const isInProgress = inProgressAt !== undefined && startsAt.getTime() <= inProgressAt;

        return (
          <Paper
            key={session.id}
            component="li"
            variant="outlined"
            sx={{ p: 3, borderRadius: 2, borderColor: '#c8d0c4', bgcolor: '#fffcf5', color: 'inherit' }}
          >
            <Stack spacing={2} sx={{ height: '100%' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" useFlexGap flexWrap="wrap" spacing={1}>
                <Typography component="time" dateTime={session.startsAtUtc} variant="body2" sx={{ fontWeight: 700 }}>
                  {sessionDate.format(startsAt)}
                </Typography>
                {isInProgress && <Typography variant="caption" color="#19382c" fontWeight={700}>In progress</Typography>}
              </Stack>
              <Stack spacing={1} sx={{ flexGrow: 1 }}>
                <Typography component="h4" variant="h6" sx={{ lineHeight: 1.3, fontWeight: 700, overflowWrap: 'anywhere' }}>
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
              <Button
                aria-label={`Delete session ${session.title}`}
                color="error"
                size="small"
                onClick={() => onDelete(session)}
                sx={{ alignSelf: 'flex-end' }}
              >
                Delete session
              </Button>
            </Stack>
          </Paper>
        );
      })}
    </Box>
  );
}
