import { Alert, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState, type SubmitEvent } from 'react';

type CreateSessionFormProps = {
  onCancel: () => void;
  onCreated: () => void;
};

type SessionDraft = {
  title: string;
  description: string;
  startsAtLocal: string;
  durationMinutes: string;
  agenda: string;
};

type SessionErrors = {
  title?: string[];
  description?: string[];
  startsAtUtc?: string[];
  durationMinutes?: string[];
};

type SessionAction = 'save' | 'generate';

type SessionValidation = {
  action: SessionAction;
  errors: SessionErrors;
};

const maxDurationMinutes = 2_147_483_647;
const agendaRequestError = 'We couldn’t generate an agenda. Try again or choose another provider.';

function parseDuration(value: string) {
  const minutes = Number(value);
  return Number.isInteger(minutes) && minutes > 0 && minutes <= maxDurationMinutes ? minutes : null;
}

function validateField(field: keyof SessionErrors, value: string, action: SessionAction) {
  if (field === 'durationMinutes') {
    return parseDuration(value) === null ? 'Enter a positive whole number of minutes.' : undefined;
  }

  if (field === 'startsAtUtc') {
    return action === 'save' && !(new Date(value).getTime() > Date.now())
      ? 'Choose a start date and time in the future.'
      : undefined;
  }

  const length = value.trim().length;
  if (action === 'save') {
    return length === 0 ? `Enter a ${field}.` : undefined;
  }

  const maxLength = field === 'title' ? 200 : 4000;
  return length === 0 || length > maxLength
    ? `Enter a ${field} of up to ${maxLength.toLocaleString('en-US')} characters.`
    : undefined;
}

export default function CreateSessionForm({ onCancel, onCreated }: CreateSessionFormProps) {
  const [draft, setDraft] = useState<SessionDraft>({
    title: '',
    description: '',
    startsAtLocal: '',
    durationMinutes: '',
    agenda: '',
  });
  const [provider, setProvider] = useState('mistral');
  const [validation, setValidation] = useState<SessionValidation | null>(null);
  const [requestError, setRequestError] = useState('');
  const [pendingAction, setPendingAction] = useState<SessionAction | null>(null);
  const isBusy = pendingAction !== null;
  const errors = validation?.errors ?? {};
  const formError = requestError || (Object.keys(errors).length ? 'Check the highlighted fields and try again.' : '');

  const sessionInput = {
    title: draft.title,
    description: draft.description,
    durationMinutes: parseDuration(draft.durationMinutes),
  };

  function updateField(field: keyof SessionDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    if (field === 'agenda') {
      return;
    }

    const errorField = field === 'startsAtLocal' ? 'startsAtUtc' : field;
    setValidation((current) => {
      if (!current) {
        return current;
      }

      const message = validateField(errorField, value, current.action);
      const nextErrors = { ...current.errors };
      if (message) {
        nextErrors[errorField] = [message];
      } else {
        delete nextErrors[errorField];
      }

      return { ...current, errors: nextErrors };
    });
  }

  async function handleGenerateAgenda() {
    if (isBusy) {
      return;
    }

    setValidation(null);
    setRequestError('');
    setPendingAction('generate');

    try {
      const response = await fetch('/api/sessions/agenda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...sessionInput, provider }),
      });
      const result: { agenda?: string; title?: string; errors?: SessionErrors } = await response.json();

      if (!response.ok) {
        if (result.errors) {
          setValidation({ action: 'generate', errors: result.errors });
        } else {
          setRequestError(result.title || agendaRequestError);
        }
      } else if (typeof result.agenda === 'string' && result.agenda.trim()) {
        updateField('agenda', result.agenda);
      } else {
        setRequestError(agendaRequestError);
      }
    } catch {
      setRequestError(agendaRequestError);
    } finally {
      setPendingAction(null);
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) {
      return;
    }

    const startsAt = new Date(draft.startsAtLocal);
    setValidation(null);
    setRequestError('');
    setPendingAction('save');

    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sessionInput,
          startsAtUtc: Number.isNaN(startsAt.getTime()) ? null : startsAt.toISOString(),
          agenda: draft.agenda,
        }),
      });

      if (response.status === 400) {
        const problem: { errors?: SessionErrors } = await response.json();
        if (problem.errors) {
          setValidation({ action: 'save', errors: problem.errors });
          return;
        }
      }

      if (!response.ok) {
        throw new Error('Session creation failed.');
      }
    } catch {
      setRequestError('We couldn’t save the session. Try again.');
      return;
    } finally {
      setPendingAction(null);
    }

    onCreated();
  }

  return (
    <Paper
      component="form"
      aria-labelledby="create-session-heading"
      variant="outlined"
      noValidate
      onSubmit={handleSubmit}
      sx={{ p: { xs: 2, sm: 3 }, maxWidth: 680, borderRadius: 2, borderColor: '#c8d0c4', bgcolor: '#fffcf5' }}
    >
      <Stack spacing={2.5}>
        <Typography component="h3" id="create-session-heading" variant="h6" sx={{ fontWeight: 700 }}>
          New session
        </Typography>
        {formError && <Alert severity="error">{formError}</Alert>}
        <TextField
          autoFocus
          required
          label="Title"
          value={draft.title}
          onChange={(event) => updateField('title', event.target.value)}
          error={Boolean(errors.title)}
          helperText={errors.title?.[0]}
          disabled={isBusy}
        />
        <TextField
          required
          multiline
          minRows={3}
          label="Description"
          value={draft.description}
          onChange={(event) => updateField('description', event.target.value)}
          error={Boolean(errors.description)}
          helperText={errors.description?.[0]}
          disabled={isBusy}
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            fullWidth
            required
            type="datetime-local"
            label="Start date and time"
            value={draft.startsAtLocal}
            onChange={(event) => updateField('startsAtLocal', event.target.value)}
            error={Boolean(errors.startsAtUtc)}
            helperText={errors.startsAtUtc?.[0] ?? 'Local time'}
            disabled={isBusy}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            fullWidth
            required
            type="number"
            label="Duration (minutes)"
            value={draft.durationMinutes}
            onChange={(event) => updateField('durationMinutes', event.target.value)}
            error={Boolean(errors.durationMinutes)}
            helperText={errors.durationMinutes?.[0]}
            disabled={isBusy}
            slotProps={{ htmlInput: { min: 1, max: maxDurationMinutes, step: 1 } }}
          />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <TextField
            id="agenda-provider"
            select
            label="AI provider"
            value={provider}
            onChange={(event) => setProvider(event.target.value)}
            disabled={isBusy}
            slotProps={{ select: { native: true } }}
            sx={{ minWidth: 160 }}
          >
            <option value="mistral">Mistral</option>
            <option value="claude">Claude</option>
          </TextField>
          <Button
            type="button"
            variant="outlined"
            onClick={handleGenerateAgenda}
            disabled={isBusy}
            loading={pendingAction === 'generate'}
            sx={{ color: '#19382c', borderColor: '#c8d0c4' }}
          >
            {draft.agenda.trim() ? 'Regenerate agenda' : 'Generate agenda'}
          </Button>
        </Stack>
        <TextField
          multiline
          minRows={4}
          label="Agenda"
          value={draft.agenda}
          onChange={(event) => updateField('agenda', event.target.value)}
          disabled={isBusy}
          helperText="Optional. You can edit the draft before saving."
        />
        <Stack direction="row" justifyContent="flex-end" spacing={1}>
          <Button color="inherit" onClick={onCancel} disabled={isBusy}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isBusy} loading={pendingAction === 'save'} sx={{ bgcolor: '#19382c' }}>
            Save session
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
