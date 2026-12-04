import { ArrowForward as ArrowForwardIcon, ChevronRight as ChevronRightIcon } from "@mui/icons-material";
import { Box, ButtonBase, Paper, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import type { DashboardReminder } from "../viewmodel/useDashboardViewModel";

interface Props {
  farmId: string;
  reminders: DashboardReminder[] | null;
  loading: boolean;
}

export function DashboardScheduleCard({ farmId, reminders, loading }: Props) {
  const navigate = useNavigate();
  const dueTodayCount =
    reminders?.filter((reminder) => reminder.statusLabel === "Due today").length ?? 0;
  const activeScheduleCount = reminders?.length ?? 0;
  const countLabel =
    reminders === null
      ? loading
        ? "Loading…"
        : "Unavailable"
      : dueTodayCount > 0
        ? `${dueTodayCount} due today`
        : `${activeScheduleCount} upcoming`;

  return (
    <Paper
      component="section"
      aria-labelledby="dashboard-schedule-title"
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
            id="dashboard-schedule-title"
            component="h2"
            sx={{ color: "primary.main", fontSize: 13, fontWeight: 700 }}
          >
            Schedule Notifier
          </Typography>
          <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 9 }}>
            Upcoming care and record-keeping reminders.
          </Typography>
        </Box>
        <Typography
          sx={{
            px: 0.9,
            py: 0.45,
            borderRadius: 999,
            bgcolor: dueTodayCount > 0 ? "#FFF4DF" : "background.default",
            color: dueTodayCount > 0 ? "#8D692D" : "text.secondary",
            fontSize: 9,
            whiteSpace: "nowrap",
          }}
        >
          {countLabel}
        </Typography>
      </Stack>
      <Box sx={{ px: 1.5 }}>
        {reminders?.map((reminder) => (
          <ButtonBase
            key={reminder.id}
            onClick={() =>
              navigate(`/farms/${farmId}/health-records/treatments-vaccinations`)
            }
            aria-label={`${reminder.title}, ${reminder.day} ${reminder.month}`}
            sx={{
              width: "100%",
              minHeight: 61,
              display: "flex",
              justifyContent: "flex-start",
              gap: 1,
              py: 0.75,
              borderBottom: "1px solid",
              borderColor: "divider",
              textAlign: "left",
              "&:last-of-type": { borderBottom: 0 },
            }}
          >
            <Box
              sx={{
                width: 32,
                minHeight: 32,
                display: "flex",
                flexShrink: 0,
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 1,
                bgcolor: reminder.overdue || reminder.statusLabel === "Due today"
                  ? "#FFF1D6"
                  : "background.default",
                color: reminder.overdue || reminder.statusLabel === "Due today"
                  ? "#8D692D"
                  : "primary.main",
              }}
            >
              <Typography sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1 }}>
                {reminder.day}
              </Typography>
              {reminder.month && (
                <Typography sx={{ mt: 0.25, fontSize: 6.5, fontWeight: 700, lineHeight: 1 }}>
                  {reminder.month}
                </Typography>
              )}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography noWrap sx={{ color: "primary.main", fontSize: 9, fontWeight: 600 }}>
                {reminder.title}
              </Typography>
              <Typography noWrap sx={{ mt: 0.25, color: "text.secondary", fontSize: 8 }}>
                {reminder.detail || "Animal not specified"}
              </Typography>
              <Typography
                sx={{
                  mt: 0.25,
                  color: reminder.overdue || reminder.statusLabel === "Due today"
                    ? "#986E2F"
                    : "text.secondary",
                  fontSize: 7.5,
                  fontWeight: reminder.overdue || reminder.statusLabel === "Due today" ? 600 : 400,
                }}
              >
                {reminder.statusLabel}
              </Typography>
            </Box>
            <ChevronRightIcon sx={{ color: "text.disabled", fontSize: 17 }} />
          </ButtonBase>
        ))}
        {reminders?.length === 0 && (
          <Typography sx={{ px: 0.5, py: 2, color: "text.secondary", fontSize: 10 }}>
            No upcoming care reminders.
          </Typography>
        )}
        {reminders === null && (
          <Typography sx={{ px: 0.5, py: 2, color: "text.secondary", fontSize: 10 }}>
            {loading ? "Loading care schedules…" : "Care schedule data is unavailable."}
          </Typography>
        )}
      </Box>
      <ButtonBase
        onClick={() => navigate(`/farms/${farmId}/health-records/treatments-vaccinations`)}
        sx={{
          width: "100%",
          minHeight: 38,
          display: "flex",
          justifyContent: "space-between",
          px: 1.75,
          borderTop: "1px solid",
          borderColor: "divider",
          color: "primary.main",
          fontSize: 9,
          fontWeight: 600,
        }}
      >
        View full schedule
        <ArrowForwardIcon sx={{ fontSize: 14 }} />
      </ButtonBase>
    </Paper>
  );
}
