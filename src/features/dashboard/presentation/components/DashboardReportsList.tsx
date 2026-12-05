import { ArrowForward as ArrowForwardIcon } from "@mui/icons-material";
import { Box, ButtonBase, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import type { DashboardAnimalGroup } from "../viewmodel/useDashboardViewModel";

interface Props {
  farmId: string;
  animalCount: number | null;
  animalGroups: DashboardAnimalGroup[];
}

export function DashboardReportsList({
  farmId,
  animalCount,
  animalGroups,
}: Props) {
  const navigate = useNavigate();
  const { t } = useTranslation("ui");
  const animalSummary =
    animalCount === null
      ? t("dashboard.animalDataUnavailable")
      : animalGroups.length > 0
        ? animalGroups
            .map(({ name, count }) => `${name}: ${count}`)
            .join(" · ")
        : animalCount === 0
          ? t("dashboard.noAnimalsYet")
          : `${animalCount} ${t("dashboard.animalsRecordedLabel")}`;
  const reports = [
    {
      title: t("dashboard.animalRecords"),
      detail: animalSummary,
      route: "livestock",
    },
    {
      title: t("dashboard.animalGroups"),
      detail: t("dashboard.organizedByGroup"),
      route: "livestock/animal-groups",
    },
    {
      title: t("dashboard.healthHistory"),
      detail: t("dashboard.recordedHealthHistory"),
      route: "health-records",
    },
    {
      title: t("dashboard.vaccinationTreatment"),
      detail: t("dashboard.vaccinationSchedule"),
      route: "health-records/treatments-vaccinations",
    },
  ];

  return (
    <Paper
      component="section"
      aria-labelledby="dashboard-reports-title"
      variant="outlined"
      sx={{
        overflow: "hidden",
        borderColor: "divider",
        borderRadius: 2,
        boxShadow: "0 3px 14px rgba(22, 61, 41, 0.06)",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        sx={{
          minHeight: 60,
          px: 1.75,
          py: 1.25,
          bgcolor: "primary.main",
          color: "common.white",
        }}
      >
        <Box>
          <Typography
            id="dashboard-reports-title"
            component="h2"
            sx={{ color: "common.white", fontSize: 13, fontWeight: 700 }}
          >
            {t("dashboard.reportList")}
          </Typography>
          <Typography sx={{ mt: 0.35, color: "rgba(255,255,255,0.82)", fontSize: 9 }}>
            {t("dashboard.reportListDescription")}
          </Typography>
        </Box>
        <Typography
          sx={{
            px: 0.9,
            py: 0.45,
            borderRadius: 999,
            bgcolor: "rgba(255,255,255,0.94)",
            color: "primary.main",
            fontSize: 8,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          {reports.length} {t("dashboard.reports")}
        </Typography>
      </Stack>
      <Box sx={{ px: 1.5 }}>
        {reports.map((report) => (
          <ButtonBase
            key={report.title}
            onClick={() => navigate(`/farms/${farmId}/${report.route}`)}
            aria-label={`${t("dashboard.viewReport")} ${report.title}`}
            sx={{
              width: "100%",
              minHeight: 74,
              display: "flex",
              justifyContent: "flex-start",
              px: 0.5,
              py: 1,
              borderBottom: "1px solid",
              borderColor: "divider",
              textAlign: "left",
              "&:last-of-type": { borderBottom: 0 },
              "&:hover": { bgcolor: "background.subtle" },
              "&.Mui-focusVisible": {
                outline: "2px solid",
                outlineColor: "secondary.main",
                outlineOffset: -2,
              },
            }}
          >
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography noWrap sx={{ color: "primary.main", fontSize: 11, fontWeight: 600 }}>
                {report.title}
              </Typography>
              <Typography noWrap sx={{ mt: 0.35, color: "#4E5951", fontSize: 9 }}>
                {report.detail}
              </Typography>
            </Box>
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.25}
              sx={{
                flexShrink: 0,
                px: 1,
                py: 0.6,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 999,
                bgcolor: "background.default",
                color: "primary.main",
                fontSize: 9,
                fontWeight: 600,
                whiteSpace: "nowrap",
                transition: "background-color 150ms ease, border-color 150ms ease",
                ".MuiButtonBase-root:hover &": {
                  bgcolor: "background.paper",
                  borderColor: "secondary.main",
                },
              }}
            >
              {t("dashboard.viewReport")}
              <ArrowForwardIcon sx={{ fontSize: 12 }} />
            </Stack>
          </ButtonBase>
        ))}
      </Box>
    </Paper>
  );
}
