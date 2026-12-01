import { Box, Paper, Typography } from "@mui/material";

interface Props {
  scheduleCount: number;
  dueCount: number;
}

export function CareSummaryCards({ scheduleCount, dueCount }: Props) {
  const metrics = [
    {
      label: "Related observation",
      value: "None recorded",
      description: "No observation linked",
    },
    {
      label: "Care action recorded",
      value: String(scheduleCount),
      description: "No treatment records",
    },
    {
      label: "Next vaccination due",
      value: dueCount ? String(dueCount) : "None",
      description: dueCount ? "Open vaccination schedules" : "No open schedules",
    },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          md: "repeat(3, minmax(0, 1fr))",
        },
        gap: 1.5,
      }}
    >
      {metrics.map((metric) => (
        <Paper
          key={metric.label}
          variant="outlined"
          sx={{ p: 2, borderRadius: 2 }}
        >
          <Typography variant="caption" color="text.secondary">
            {metric.label}
          </Typography>
          <Typography variant="h6" fontWeight={700} sx={{ mt: 0.5 }}>
            {metric.value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {metric.description}
          </Typography>
        </Paper>
      ))}
    </Box>
  );
}
