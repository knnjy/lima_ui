import {
  ArrowForward as ArrowForwardIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  WarningAmberRounded as WarningAmberRoundedIcon,
} from "@mui/icons-material";
import { Box, Button, ButtonBase, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { HealthObservationApiRecord } from "../../../health/model/entities/HealthObservation";
import type { DashboardAnimalGroup } from "../viewmodel/useDashboardViewModel";

const groupColors = ["#163D29", "#708D36", "#DCE8CF", "#A8BE8C", "#8AA27A"];

interface Props {
  totalAnimals: number | null;
  animalGroups: DashboardAnimalGroup[];
  observationCount: number | null;
  activeObservations: HealthObservationApiRecord[];
  loading: boolean;
  onSelectAnimalGroup: (speciesId: string, speciesName: string) => void;
  onReviewObservations: () => void;
}

function getPieSlicePath(startPercent: number, endPercent: number): string {
  if (endPercent - startPercent >= 100) {
    return "M 50 2 A 48 48 0 1 1 50 98 A 48 48 0 1 1 50 2 Z";
  }

  const startAngle = (startPercent / 100) * 360 - 90;
  const endAngle = (endPercent / 100) * 360 - 90;
  const startX = 50 + 48 * Math.cos((startAngle * Math.PI) / 180);
  const startY = 50 + 48 * Math.sin((startAngle * Math.PI) / 180);
  const endX = 50 + 48 * Math.cos((endAngle * Math.PI) / 180);
  const endY = 50 + 48 * Math.sin((endAngle * Math.PI) / 180);
  const largeArc = endPercent - startPercent > 50 ? 1 : 0;

  return `M 50 50 L ${startX} ${startY} A 48 48 0 ${largeArc} 1 ${endX} ${endY} Z`;
}

export function LivestockAnalysisCard({
  totalAnimals,
  animalGroups,
  observationCount,
  activeObservations,
  loading,
  onSelectAnimalGroup,
  onReviewObservations,
}: Props) {
  const { t, i18n } = useTranslation("ui");
  const firstObservation = activeObservations[0];
  const observationSubject = firstObservation
    ? firstObservation.animal_name ??
      firstObservation.animal_identifier_number ??
      firstObservation.animal_group_name
    : null;
  const groupTotal = animalGroups.reduce(
    (total, group) => total + Math.max(0, group.count),
    0,
  );
  let chartOffset = 0;
  const chartSlices = animalGroups.flatMap((group, index) => {
    if (group.count <= 0 || groupTotal === 0) return [];
    const start = chartOffset;
    chartOffset += (group.count / groupTotal) * 100;
    const middleAngle = ((start + chartOffset) / 2) * 3.6 - 90;
    const labelRadius = 30;
    return [{
      group,
      color: groupColors[index % groupColors.length],
      path: getPieSlicePath(start, chartOffset),
      labelX: 50 + labelRadius * Math.cos((middleAngle * Math.PI) / 180),
      labelY: 50 + labelRadius * Math.sin((middleAngle * Math.PI) / 180),
      labelColor: index < 2 ? "#FFFFFF" : "#163D29",
    }];
  });
  const language = i18n.resolvedLanguage ?? i18n.language;
  const reportDate = new Intl.DateTimeFormat(language, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());
  const observationTitle =
    activeObservations.length > 0
      ? `${activeObservations.length} ${t(
          activeObservations.length === 1
            ? "dashboard.activeObservationsOne"
            : "dashboard.activeObservationsMany",
        )}`
      : observationCount === null
        ? loading
          ? t("dashboard.loadingObservations")
          : t("dashboard.observationsUnavailable")
        : observationCount === 0
          ? t("dashboard.noObservations")
          : t("dashboard.noActiveObservations");
  const observationDescription =
    activeObservations.length > 0
      ? observationSubject
        ? null
        : t("dashboard.reviewActiveRecords")
      : observationCount === null
        ? t("dashboard.reviewHealthUpdates")
        : t("dashboard.healthUpToDate");
  const showObservationPanel =
    activeObservations.length > 0 || observationCount !== null || loading;

  return (
    <Paper
      component="section"
      aria-labelledby="livestock-analysis-title"
      variant="outlined"
      sx={{
        overflow: "hidden",
        borderColor: "divider",
        borderRadius: 2,
        boxShadow: "0 3px 14px rgba(22, 61, 41, 0.1)",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        sx={{
          minHeight: 48,
          px: { xs: 1.5, sm: 2 },
          py: 1,
          bgcolor: "primary.main",
          color: "common.white",
        }}
      >
        <Typography
          id="livestock-analysis-title"
          component="h2"
          sx={{ color: "common.white", fontSize: 14, fontWeight: 700 }}
        >
          {t("dashboard.analysisReport")}
        </Typography>
        <Typography
          sx={{
            px: 1,
            py: 0.5,
            borderRadius: 999,
            bgcolor: "rgba(255,255,255,0.94)",
            color: "primary.main",
            fontSize: 8,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          {reportDate}
        </Typography>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: showObservationPanel
            ? { xs: "1fr", md: "1.05fr 0.95fr" }
            : "1fr",
          gap: 1.25,
          p: { xs: 1.25, sm: 1.75 },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: showObservationPanel
              ? { xs: "1fr", sm: "minmax(90px, 0.7fr) minmax(0, 1.3fr)" }
              : { xs: "1fr", sm: "1fr auto 1fr" },
            alignItems: "center",
            gap: 1.25,
            minHeight: 128,
            p: { xs: 1.25, sm: 1.5 },
            borderRadius: 2,
            bgcolor: "#F5F7F1",
          }}
        >
          <Box sx={{ textAlign: { xs: "center", sm: "left" } }}>
            <Typography sx={{ color: "#4E5951", fontSize: 9, fontWeight: 500 }}>
              {t("dashboard.totalAnimals")}
            </Typography>
            <Typography
              sx={{
                mt: 0.2,
                color: "primary.main",
                fontSize: { xs: 30, sm: 36 },
                fontWeight: 700,
                lineHeight: 1.05,
              }}
            >
              {totalAnimals ?? "—"}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: showObservationPanel
                ? { xs: "center", sm: "flex-start" }
                : "center",
              gap: 1.25,
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: { xs: 128, sm: 148 },
                height: { xs: 128, sm: 148 },
                flex: "0 0 auto",
                borderRadius: "50%",
                "& svg": { display: "block", width: "100%", height: "100%" },
                "& .dashboard-pie-slice:hover": { opacity: 0.82 },
                "& .dashboard-pie-slice:focus-visible": {
                  outline: "none",
                  stroke: "#163D29",
                  strokeWidth: 3,
                },
              }}
            >
              {chartSlices.length > 0 ? (
                <svg
                  viewBox="0 0 100 100"
                  role="group"
                  aria-label={t("dashboard.animalDistribution")}
                >
                  <title>{t("dashboard.animalDistribution")}</title>
                  {chartSlices.map(
                    ({ group, color, path, labelX, labelY, labelColor }) => (
                      <g key={group.speciesId}>
                        <path
                          className="dashboard-pie-slice"
                          d={path}
                          fill={color}
                          stroke="#FFFFFF"
                          strokeWidth={1.5}
                          tabIndex={0}
                          role="button"
                          aria-label={`${t("dashboard.viewAnimals")} ${group.name}`}
                          onClick={() =>
                            onSelectAnimalGroup(group.speciesId, group.name)
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              onSelectAnimalGroup(group.speciesId, group.name);
                            }
                          }}
                          style={{ cursor: "pointer", transition: "opacity 150ms ease" }}
                        />
                        <text
                          x={labelX}
                          y={labelY}
                          fill={labelColor}
                          fontSize="8"
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          pointerEvents="none"
                        >
                          {group.count}
                        </text>
                      </g>
                    ),
                  )}
                </svg>
              ) : (
                <Box
                  aria-hidden="true"
                  sx={{
                    width: "100%",
                    height: "100%",
                    border: "3px solid #FFFFFF",
                    borderRadius: "50%",
                    bgcolor: "#E5EBE1",
                    boxShadow: "0 1px 5px rgba(22, 61, 41, 0.12)",
                  }}
                />
              )}
            </Box>
            <Stack spacing={0.65} sx={{ minWidth: 0 }}>
              {animalGroups.length > 0 ? (
                animalGroups.map((group, index) => (
                  <ButtonBase
                    key={group.speciesId}
                    onClick={() =>
                      onSelectAnimalGroup(group.speciesId, group.name)
                    }
                    aria-label={`${t("dashboard.viewAnimals")} ${group.name}`}
                    sx={{
                      minWidth: 0,
                      justifyContent: "flex-start",
                      gap: 0.6,
                      borderRadius: 0.5,
                      textAlign: "left",
                      "&:focus-visible": {
                        outline: "2px solid",
                        outlineColor: "secondary.main",
                        outlineOffset: 2,
                      },
                    }}
                  >
                    <Box
                      aria-hidden="true"
                      sx={{
                        width: 7,
                        height: 7,
                        flex: "0 0 auto",
                        borderRadius: "50%",
                        bgcolor: groupColors[index % groupColors.length],
                      }}
                    />
                    <Typography
                      noWrap
                      sx={{ minWidth: 0, color: "#4E5951", fontSize: 8 }}
                    >
                      {group.name} · <strong>{group.count}</strong>
                    </Typography>
                  </ButtonBase>
                ))
              ) : (
                <Typography sx={{ color: "#4E5951", fontSize: 9 }}>
                  {t("dashboard.groupBreakdownUnavailable")}
                </Typography>
              )}
            </Stack>
          </Box>
        </Box>

        {showObservationPanel && (
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
            sx={{
              minHeight: 128,
              p: { xs: 1.25, sm: 1.5 },
              borderRadius: 2,
              bgcolor: "#EEF3E7",
            }}
          >
            {activeObservations.length > 0 ? (
              <WarningAmberRoundedIcon
                sx={{ color: "#8D692D", fontSize: 21, flexShrink: 0 }}
              />
            ) : (
              <CheckCircleOutlineIcon
                sx={{ color: "secondary.dark", fontSize: 21, flexShrink: 0 }}
              />
            )}
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ color: "primary.main", fontSize: 10, fontWeight: 700 }}>
                {observationTitle}
              </Typography>
              <Typography sx={{ mt: 0.4, color: "#4E5951", fontSize: 8.5, lineHeight: 1.5 }}>
                {observationSubject && activeObservations.length > 0 ? (
                  <>
                    {t("dashboard.latestActiveRecordLabel")} {observationSubject}.
                  </>
                ) : (
                  observationDescription
                )}
              </Typography>
            </Box>
            {activeObservations.length > 0 && (
              <Button
                size="small"
                variant="contained"
                onClick={onReviewObservations}
                endIcon={<ArrowForwardIcon sx={{ fontSize: "13px !important" }} />}
                sx={{
                  minWidth: 0,
                  px: 1.1,
                  py: 0.55,
                  borderRadius: 1,
                  fontSize: 8,
                  fontWeight: 600,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                }}
              >
                {t("dashboard.reviewHealthRecords")}
              </Button>
            )}
          </Stack>
        )}
      </Box>
    </Paper>
  );
}
