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
import { useTranslation } from "react-i18next";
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

function formatDateTime(value: string | null | undefined, language: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatDate(value: string | null | undefined, language: string): string {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(language, {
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
  const { t, i18n } = useTranslation("ui");
  const language = i18n.resolvedLanguage ?? i18n.language;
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
    (observation?.animal_group_id
      ? t("health.animalGroup")
      : t("health.animal"));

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
          {t("health.healthObservation")}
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
        {loading && <Alert severity="info">{t("health.loadingObservation")}</Alert>}
        {error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={onRetry}>
                {t("common.retry")}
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
                label={t("health.animal")}
                value={
                  observation.animal_identifier_number
                    ? `${target} · ${observation.animal_identifier_number}`
                    : target
                }
              />
              <DetailField
                label={t("health.severity")}
                value={
                  t(`health.${observation.severity}`)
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
                    {t("health.status")}
                  </Typography>
                  {editingStatus ? (
                    <Typography
                      variant="caption"
                      color="primary.main"
                      fontWeight={700}
                    >
                      {t("health.editingStatus")}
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
                      {t("common.edit")}
                    </Button>
                  )}
                </Stack>
                {editingStatus ? (
                  <Stack spacing={1}>
                    <TextField
                      select
                      size="small"
                      aria-label={t("health.status")}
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
                      <option value="active">{t("health.active")}</option>
                      <option value="recovering">{t("health.recovering")}</option>
                      <option value="resolved">{t("health.resolved")}</option>
                      <option value="died">{t("health.died")}</option>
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
                        {statusSaving ? t("common.saving") : t("health.saveStatus")}
                      </Button>
                      <Button
                        size="small"
                        onClick={cancelStatusEdit}
                        disabled={statusSaving}
                      >
                        {t("common.cancel")}
                      </Button>
                    </Stack>
                  </Stack>
                ) : (
                  <Typography variant="body2" fontWeight={600}>
                    {t(`health.${observation.status}`)}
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
                label={t("health.affectedCount")}
                value={String(observation.affected_count)}
              />
              <DetailField
                label={t("health.symptomStart")}
                value={formatDate(observation.symptom_start_date, language)}
              />
              <DetailField
                label={t("health.observedAt")}
                value={formatDateTime(observation.observed_at, language)}
              />
              <DetailField
                label={t("health.recordedBy")}
                value={observation.recorded_by_name ?? "—"}
              />
              <DetailField
                label={t("health.resolvedAt")}
                value={formatDateTime(observation.resolved_at, language)}
              />
            </Box>

            {statusError && <Alert severity="error">{statusError}</Alert>}

            <Divider />

            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                {t("health.symptoms")}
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
                        {i18n.language === "tl"
                          ? symptom.name_filipino ?? symptom.name_english ?? symptom.name
                          : symptom.name_english ?? symptom.name}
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
                  {t("health.noSymptoms")}
                </Typography>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>
                {t("health.observationNotes")}
              </Typography>
              <Typography variant="body2" color={observation.notes ? "text.primary" : "text.secondary"}>
                {observation.notes ?? t("health.noNotes")}
              </Typography>
            </Box>
          </Stack>
        )}
      </Box>
    </Paper>
  );
}
