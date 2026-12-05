import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import type {
  HealthObservationDetailApiResponse,
  HealthObservationStatus,
} from "../../../model/entities/HealthObservation";

interface Props {
  observation: HealthObservationDetailApiResponse | null;
  loading: boolean;
  error: string | null;
  statusError: string | null;
  statusSaving: boolean;
  canEditStatus: boolean;
  statusEditDisabledReason: string | null;
  onStatusChange: (status: HealthObservationStatus) => Promise<boolean>;
  onRetry: () => void;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600}>
        {value}
      </Typography>
    </Box>
  );
}

export function HealthObservationDetailPanel({
  observation,
  loading,
  error,
  statusError,
  statusSaving,
  canEditStatus,
  statusEditDisabledReason,
  onStatusChange,
  onRetry,
}: Props) {
  const [editingStatus, setEditingStatus] = useState(false);
  const [draftStatus, setDraftStatus] =
    useState<HealthObservationStatus>("active");

  useEffect(() => {
    setEditingStatus(false);
    if (observation) setDraftStatus(observation.status);
  }, [observation?.observation_id, observation?.status]);

  const target =
    observation?.animal_name ??
    observation?.animal_group_name ??
    (observation?.animal_group_id ? "Animal group" : "Animal");

  const saveStatus = async () => {
    if (await onStatusChange(draftStatus)) setEditingStatus(false);
  };

  const cancelStatusEdit = () => {
    if (observation) setDraftStatus(observation.status);
    setEditingStatus(false);
  };

  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <Stack
        spacing={0.25}
        sx={{
          px: 2,
          py: 1.5,
          borderBottom: 1,
          borderColor: "primary.dark",
          bgcolor: "primary.main",
          color: "common.white",
        }}
      >
        <Typography
          variant="overline"
          sx={{ color: "rgba(255,255,255,0.8)" }}
        >
          Health observation
        </Typography>
        <Typography
          variant="h6"
          component="h2"
          fontWeight={700}
          color="common.white"
        >
          {target}
        </Typography>
      </Stack>
      <Box sx={{ p: 2 }}>
        {loading && <Alert severity="info">Loading observation details…</Alert>}
        {error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={onRetry}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}
        {!loading && !error && observation && (
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",
                  sm: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              <DetailField
                label="Animal"
                value={
                  observation.animal_identifier_number
                    ? `${target} · ${observation.animal_identifier_number}`
                    : target
                }
              />
              <DetailField
                label="Severity"
                value={
                  observation.severity.charAt(0).toUpperCase() +
                  observation.severity.slice(1)
                }
              />
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mb: 0.5 }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Status
                  </Typography>
                  {editingStatus ? (
                    <Typography
                      variant="caption"
                      color="primary.main"
                      fontWeight={700}
                    >
                      Editing status
                    </Typography>
                  ) : (
                    <Button
                      size="small"
                      startIcon={<EditOutlinedIcon />}
                      onClick={() => {
                        setDraftStatus(observation.status);
                        setEditingStatus(true);
                      }}
                      disabled={statusSaving || !canEditStatus}
                    >
                      Edit
                    </Button>
                  )}
                </Stack>
                {editingStatus ? (
                  <Stack spacing={1}>
                    <TextField
                      select
                      size="small"
                      aria-label="Status"
                      value={draftStatus}
                      onChange={(event) =>
                        setDraftStatus(
                          event.target.value as HealthObservationStatus,
                        )
                      }
                      SelectProps={{ native: true }}
                      disabled={statusSaving || !canEditStatus}
                      fullWidth
                    >
                      <option value="active">Active</option>
                      <option value="recovering">Recovering</option>
                      <option value="resolved">Resolved</option>
                      <option value="died">Died</option>
                    </TextField>
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => void saveStatus()}
                        disabled={
                          statusSaving ||
                          !canEditStatus ||
                          draftStatus === observation.status
                        }
                      >
                        {statusSaving ? "Saving…" : "Save"}
                      </Button>
                      <Button
                        size="small"
                        onClick={cancelStatusEdit}
                        disabled={statusSaving}
                      >
                        Cancel
                      </Button>
                    </Stack>
                  </Stack>
                ) : (
                  <Typography variant="body2" fontWeight={600}>
                    {observation.status.charAt(0).toUpperCase() +
                      observation.status.slice(1)}
                  </Typography>
                )}
                {!canEditStatus && statusEditDisabledReason && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.5 }}
                  >
                    {statusEditDisabledReason}
                  </Typography>
                )}
              </Box>
              <DetailField
                label="Affected count"
                value={String(observation.affected_count)}
              />
              <DetailField
                label="Symptom start"
                value={formatDate(observation.symptom_start_date)}
              />
              <DetailField
                label="Observed at"
                value={formatDateTime(observation.observed_at)}
              />
              <DetailField
                label="Recorded by"
                value={observation.recorded_by_name ?? "—"}
              />
              <DetailField
                label="Resolved at"
                value={formatDateTime(observation.resolved_at)}
              />
            </Box>

            {statusError && <Alert severity="error">{statusError}</Alert>}

            <Divider />

            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                Symptoms
              </Typography>
              {observation.symptoms?.length ? (
                <Stack spacing={1.5}>
                  {observation.symptoms.map((symptom) => (
                    <Box
                      key={symptom.symptom_id}
                      sx={{
                        p: 1.5,
                        bgcolor: "action.hover",
                        borderRadius: 1.5,
                      }}
                    >
                      <Typography variant="body2" fontWeight={600}>
                        {symptom.name_english ?? symptom.name}
                      </Typography>
                      {symptom.name_filipino && (
                        <Typography variant="body2" color="text.secondary">
                          {symptom.name_filipino}
                        </Typography>
                      )}
                      {symptom.notes && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {symptom.notes}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No symptoms recorded.
                </Typography>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>
                Observation notes
              </Typography>
              <Typography variant="body2" color={observation.notes ? "text.primary" : "text.secondary"}>
                {observation.notes ?? "No notes recorded."}
              </Typography>
            </Box>
          </Stack>
        )}
      </Box>
    </Paper>
  );
}
