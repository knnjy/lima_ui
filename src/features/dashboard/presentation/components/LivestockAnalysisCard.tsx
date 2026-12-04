import {
  ArrowForward as ArrowForwardIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  WarningAmberRounded as WarningAmberRoundedIcon,
} from "@mui/icons-material";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import type { HealthObservationApiRecord } from "../../../health/model/entities/HealthObservation";
import type { DashboardAnimalGroup } from "../viewmodel/useDashboardViewModel";

const groupColors = ["#163D29", "#708D36", "#DCE8CF", "#A8BE8C", "#8AA27A"];

interface Props {
  totalAnimals: number | null;
  animalGroups: DashboardAnimalGroup[];
  observationCount: number | null;
  activeObservations: HealthObservationApiRecord[];
  loading: boolean;
  onReviewObservations: () => void;
}

export function LivestockAnalysisCard({
  totalAnimals,
  animalGroups,
  observationCount,
  activeObservations,
  loading,
  onReviewObservations,
}: Props) {
  const firstObservation = activeObservations[0];
  const observationSubject = firstObservation
    ? firstObservation.animal_name ??
      firstObservation.animal_identifier_number ??
      firstObservation.animal_group_name
    : null;

  return (
    <Paper
      component="section"
      aria-labelledby="livestock-analysis-title"
      variant="outlined"
      sx={{
        p: { xs: 1.75, sm: 2 },
        borderColor: "divider",
        borderRadius: 2,
        boxShadow: "0 3px 14px rgba(22, 61, 41, 0.06)",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        gap={1}
      >
        <Box>
          <Typography
            id="livestock-analysis-title"
            component="h2"
            sx={{ color: "primary.main", fontSize: 14, fontWeight: 700 }}
          >
            Livestock Analysis Report
          </Typography>
          <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 10 }}>
            A summary of recorded livestock and current health observations.
          </Typography>
        </Box>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "1.1fr repeat(3, 1fr)",
          },
          gap: 1,
          mt: 1.5,
        }}
      >
        <Box
          sx={{
            minHeight: 61,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            px: 1.25,
            py: 0.75,
            borderRadius: 1.25,
            bgcolor: "background.subtle",
          }}
        >
          <Typography sx={{ color: "primary.main", fontSize: 23, fontWeight: 700, lineHeight: 1.1 }}>
            {totalAnimals ?? "—"}
          </Typography>
          <Typography sx={{ mt: 0.45, color: "text.secondary", fontSize: 9 }}>
            Total animals
          </Typography>
        </Box>
        {animalGroups.map((group, index) => (
          <Box
            key={group.name}
            sx={{
              minHeight: 61,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              px: 1.25,
              py: 0.75,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1.25,
              borderLeft: `3px solid ${groupColors[index % groupColors.length]}`,
              bgcolor: "background.paper",
              boxShadow: "0 2px 6px rgba(22, 61, 41, 0.04)",
            }}
          >
            <Typography sx={{ color: "primary.main", fontSize: 15, fontWeight: 700, lineHeight: 1.1 }}>
              {group.count}
            </Typography>
            <Typography sx={{ mt: 0.45, color: "text.secondary", fontSize: 9 }}>
              {group.name}
            </Typography>
          </Box>
        ))}
        {!loading && animalGroups.length === 0 && totalAnimals === 0 && (
          <Typography
            sx={{
              gridColumn: { xs: "1 / -1", sm: "2 / -1" },
              alignSelf: "center",
              px: 1.25,
              color: "text.secondary",
              fontSize: 10,
            }}
          >
            No animals have been recorded for this farm yet.
          </Typography>
        )}
        {!loading && totalAnimals === null && (
          <Typography
            sx={{
              gridColumn: { xs: "1 / -1", sm: "2 / -1" },
              alignSelf: "center",
              px: 1.25,
              color: "text.secondary",
              fontSize: 10,
            }}
          >
            Animal counts are unavailable.
          </Typography>
        )}
      </Box>

      {totalAnimals !== null && totalAnimals > 0 && animalGroups.length > 0 && (
        <Box
          role="img"
          aria-label={`Animal distribution: ${animalGroups
            .map(({ name, count }) => `${count} ${name.toLowerCase()}`)
            .join(", ")}`}
          sx={{
            display: "flex",
            gap: 0.5,
            height: 5,
            overflow: "hidden",
            mt: 1.25,
            borderRadius: 999,
            bgcolor: "background.default",
          }}
        >
          {animalGroups.map((group, index) => (
            <Box
              key={group.name}
              sx={{
                width: `${(group.count / totalAnimals) * 100}%`,
                bgcolor: groupColors[index % groupColors.length],
                borderRadius: 999,
              }}
            />
          ))}
        </Box>
      )}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
        sx={{ mt: 1.25, p: 1.1, borderRadius: 1.25, bgcolor: "background.subtle" }}
      >
        {activeObservations.length > 0 ? (
          <WarningAmberRoundedIcon sx={{ color: "secondary.dark", fontSize: 18, flexShrink: 0 }} />
        ) : (
          <CheckCircleOutlineIcon sx={{ color: "secondary.dark", fontSize: 18, flexShrink: 0 }} />
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ color: "primary.main", fontSize: 10, fontWeight: 700 }}>
            {activeObservations.length > 0
              ? `${activeObservations.length} active health observation${activeObservations.length === 1 ? "" : "s"}`
              : observationCount === null
                ? loading
                  ? "Loading health observations…"
                  : "Health observations are unavailable."
                : observationCount === 0
                  ? "No health observations recorded."
                  : "No active health observations."}
          </Typography>
          {activeObservations.length > 0 && (
            <Typography sx={{ mt: 0.25, color: "text.secondary", fontSize: 9, lineHeight: 1.45 }}>
              {observationSubject
                ? `Latest active record: ${observationSubject}.`
                : "Review the active records for this farm."}
            </Typography>
          )}
        </Box>
        {activeObservations.length > 0 && (
          <Button
            size="small"
            variant="contained"
            onClick={onReviewObservations}
            endIcon={<ArrowForwardIcon sx={{ fontSize: "13px !important" }} />}
            sx={{
              minWidth: 0,
              px: 1.25,
              py: 0.6,
              borderRadius: 999,
              fontSize: 9,
              fontWeight: 600,
              textTransform: "none",
              whiteSpace: "nowrap",
            }}
          >
            Review health records
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
