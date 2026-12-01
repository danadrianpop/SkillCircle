import { Box, CssBaseline, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

export default function App() {
  const [apiStatus, setApiStatus] = useState('Checking API connection…');

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/health', { signal: controller.signal })
      .then((response) => {
        setApiStatus(response.status === 204 ? 'API connected' : 'API unavailable');
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus('API unavailable');
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <>
      <CssBaseline />
      <Box
        component="main"
        sx={{
          minHeight: '100dvh',
          display: 'grid',
          alignItems: 'center',
          backgroundColor: '#f6f3eb',
          color: '#19382c',
          px: { xs: 3, sm: 8 },
          py: 8,
        }}
      >
        <Stack spacing={3} sx={{ width: '100%', maxWidth: 840, mx: 'auto' }}>
          <Typography
            component="h1"
            sx={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2.75rem, 10vw, 6.5rem)', lineHeight: 1 }}
          >
            SkillCircle
          </Typography>
          <Typography sx={{ fontSize: { xs: '1.125rem', sm: '1.375rem' } }}>
            Internal learning and knowledge-sharing sessions.
          </Typography>
          <Typography role="status" variant="body2" sx={{ pt: 3, borderTop: '1px solid #c8d0c4' }}>
            {apiStatus}
          </Typography>
        </Stack>
      </Box>
    </>
  );
}
