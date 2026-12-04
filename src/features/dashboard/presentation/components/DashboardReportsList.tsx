import {
  ArrowForward as ArrowForwardIcon,
  FavoriteBorderOutlined as FavoriteBorderOutlinedIcon,
  Inventory2Outlined as Inventory2OutlinedIcon,
  MonitorWeightOutlined as MonitorWeightOutlinedIcon,
  RestaurantOutlined as RestaurantOutlinedIcon,
} from "@mui/icons-material";
import { Box, ButtonBase, Paper, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

interface Props {
  farmId: string;
  animalCount: number | null;
  observationCount: number | null;
  reminderCount: number | null;
}

export function DashboardReportsList({
  farmId,
  animalCount,
  observationCount,
  reminderCount,
}: Props) {
  const navigate = useNavigate();
  const reports = [
    {
      title: "Animal inventory",
      detail:
        animalCount === null
          ? "Animal data unavailable"
          : `${animalCount} animal${animalCount === 1 ? "" : "s"} recorded`,
      icon: <Inventory2OutlinedIcon />,
      route: "livestock",
    },
    {
      title: "Health observations",
      detail:
        observationCount === null
          ? "Observation data unavailable"
          : `${observationCount} observation${observationCount === 1 ? "" : "s"} recorded`,
      icon: <RestaurantOutlinedIcon />,
      route: "health-records",
    },
    {
      title: "Weight records",
      detail: "Review weights in livestock records",
      icon: <MonitorWeightOutlinedIcon />,
      route: "livestock",
    },
    {
      title: "Breeding & health",
      detail:
        reminderCount === null
          ? "Care schedule data unavailable"
          : `${reminderCount} active care schedule${reminderCount === 1 ? "" : "s"}`,
      icon: <FavoriteBorderOutlinedIcon />,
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
        sx={{ minHeight: 60, px: 1.75, py: 1.25, borderBottom: "1px solid", borderColor: "divider" }}
      >
        <Box>
          <Typography
            id="dashboard-reports-title"
            component="h2"
            sx={{ color: "primary.main", fontSize: 13, fontWeight: 700 }}
          >
            Reports List
          </Typography>
          <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 9 }}>
            Review livestock and care records for this farm.
          </Typography>
        </Box>
      </Stack>
      <Box sx={{ px: 1.5 }}>
        {reports.map((report) => (
          <ButtonBase
            key={report.title}
            onClick={() => navigate(`/farms/${farmId}/${report.route}`)}
            aria-label={`View ${report.title}`}
            sx={{
              width: "100%",
              minHeight: 58,
              display: "flex",
              justifyContent: "flex-start",
              gap: 1,
              px: 0.5,
              py: 0.75,
              borderBottom: "1px solid",
              borderColor: "divider",
              textAlign: "left",
              "&:last-of-type": { borderBottom: 0 },
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 29,
                height: 29,
                display: "grid",
                flexShrink: 0,
                placeItems: "center",
                borderRadius: 1,
                bgcolor: "background.subtle",
                color: "secondary.dark",
                "& svg": { fontSize: 15 },
              }}
            >
              {report.icon}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography noWrap sx={{ color: "primary.main", fontSize: 10, fontWeight: 600 }}>
                {report.title}
              </Typography>
              <Typography noWrap sx={{ mt: 0.35, color: "text.secondary", fontSize: 8.5 }}>
                {report.detail}
              </Typography>
            </Box>
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.25}
              sx={{
                flexShrink: 0,
                px: 0.85,
                py: 0.5,
                borderRadius: 999,
                bgcolor: "background.default",
                color: "primary.main",
                fontSize: 8,
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              View report
              <ArrowForwardIcon sx={{ fontSize: 12 }} />
            </Stack>
          </ButtonBase>
        ))}
      </Box>
    </Paper>
  );
}
