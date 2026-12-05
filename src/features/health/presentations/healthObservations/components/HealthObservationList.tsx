import {
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { tokens } from "../../../../../shared/theme/tokens";
import type { HealthObservationApiRecord } from "../../../model/entities/HealthObservation";

interface Props {
  observations: HealthObservationApiRecord[];
  selectedObservationId: string | null;
  onSelectObservation: (observationId: string) => void;
}

const tableHeadSx = {
  bgcolor: tokens.colors.background.subtle,
  "& .MuiTableCell-root": {
    color: "text.secondary",
    fontSize: 11,
    fontWeight: 700,
    py: 1.25,
    textTransform: "uppercase" as const,
  },
};

function formatDateTime(value: string, language: string): string {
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

export function HealthObservationList({
  observations,
  selectedObservationId,
  onSelectObservation,
}: Props) {
  const { t, i18n } = useTranslation("ui");
  const language = i18n.resolvedLanguage ?? i18n.language;
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <Stack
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
          variant="h6"
          component="h2"
          fontWeight={700}
          color="common.white"
        >
          {t("health.observationRecords")}
        </Typography>
      </Stack>
      <TableContainer>
        <Table aria-label={t("health.observationRecords")} sx={{ minWidth: 680 }}>
          <TableHead sx={tableHeadSx}>
            <TableRow>
              <TableCell>{t("health.animalOrGroup")}</TableCell>
              <TableCell>{t("health.severity")}</TableCell>
              <TableCell>{t("health.status")}</TableCell>
              <TableCell>{t("health.affected")}</TableCell>
              <TableCell>{t("health.symptomStart")}</TableCell>
              <TableCell>{t("health.observedAt")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {observations.map((observation) => (
              <TableRow
                key={observation.observation_id}
                hover
                selected={selectedObservationId === observation.observation_id}
                tabIndex={0}
                role="button"
                aria-label={`${t("health.viewObservation")}: ${
                  observation.animal_name ??
                  observation.animal_group_name ??
                  t("health.healthObservation")
                }`}
                onClick={() => onSelectObservation(observation.observation_id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectObservation(observation.observation_id);
                  }
                }}
                sx={{
                  cursor: "pointer",
                  "&.Mui-selected, &.Mui-selected:hover": {
                    bgcolor: "action.selected",
                  },
                }}
              >
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {observation.animal_name ??
                      observation.animal_group_name ??
                      (observation.animal_group_id
                        ? t("health.animalGroup")
                        : t("health.animal"))}
                  </Typography>
                  {observation.animal_identifier_number && (
                    <Typography variant="caption" color="text.secondary">
                      {observation.animal_identifier_number}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      t(`health.${observation.severity}`)
                    }
                    size="small"
                    sx={{
                      bgcolor:
                        observation.severity === "severe"
                          ? "#FCEDEA"
                          : observation.severity === "moderate"
                            ? "#FFF3E3"
                            : "#EEF4E9",
                      color:
                        observation.severity === "severe"
                          ? "#A4382C"
                          : observation.severity === "moderate"
                            ? tokens.colors.accent.orange
                            : tokens.colors.accent.green,
                      border: 0,
                      fontWeight: 600,
                    }}
                  />
                </TableCell>
                <TableCell>
                  {t(`health.${observation.status}`)}
                </TableCell>
                <TableCell>{observation.affected_count}</TableCell>
                <TableCell>{formatDate(observation.symptom_start_date, language)}</TableCell>
                <TableCell>{formatDateTime(observation.observed_at, language)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
