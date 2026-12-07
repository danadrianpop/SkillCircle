import { Box, CssBaseline, Stack, Typography } from '@mui/material';
import LearningSessions from './sessions/LearningSessions';

export default function App() {
  return (
    <>
      <CssBaseline />
      <Box
        component="main"
        sx={{
          minHeight: '100dvh',
          backgroundColor: '#f6f3eb',
          color: '#19382c',
          px: { xs: 3, sm: 5, md: 8 },
          py: { xs: 5, md: 9 },
        }}
      >
        <Stack spacing={{ xs: 4, md: 6 }} sx={{ maxWidth: 1120, mx: 'auto' }}>
          <Stack component="header" spacing={1.5}>
            <Typography
              component="h1"
              sx={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2.75rem, 8vw, 5.5rem)', lineHeight: 1 }}
            >
              SkillCircle
            </Typography>
            <Typography sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Internal learning and knowledge-sharing sessions.
            </Typography>
          </Stack>

          <LearningSessions />
        </Stack>
      </Box>
    </>
  );
}
