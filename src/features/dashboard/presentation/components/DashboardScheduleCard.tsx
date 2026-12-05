import {
  AddOutlined as AddOutlinedIcon,
  ArrowForward as ArrowForwardIcon,
  ChevronRight as ChevronRightIcon,
} from "@mui/icons-material";
import { Box, Button, ButtonBase, Paper, Stack, Typography } from "@mui/material";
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
  const overdueCount =
    reminders?.filter((reminder) => reminder.overdue).length ?? 0;
  const activeScheduleCount = reminders?.length ?? 0;
  const countLabel =
    reminders === null
      ? loading
        ? "Loading…"
        : "Unavailable"
      : overdueCount > 0
        ? `${overdueCount} overdue`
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
            id="dashboard-schedule-title"
            component="h2"
            sx={{ color: "common.white", fontSize: 13, fontWeight: 700 }}
          >
            Schedule Notifier
          </Typography>
          <Typography sx={{ mt: 0.35, color: "rgba(255,255,255,0.82)", fontSize: 9 }}>
            Upcoming care and record-keeping reminders.
          </Typography>
        </Box>
        <Typography
          sx={{
            px: 0.9,
            py: 0.45,
            borderRadius: 999,
            bgcolor: "#F5F7F1",
            color: overdueCount > 0 || dueTodayCount > 0 ? "#8D692D" : "primary.main",
            fontSize: 9,
            fontWeight: 600,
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
              <Typography noWrap sx={{ mt: 0.25, color: "#4E5951", fontSize: 8 }}>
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
          <Typography sx={{ px: 0.5, py: 2, color: "#4E5951", fontSize: 10 }}>
            No upcoming care reminders.
          </Typography>
        )}
        {reminders === null && (
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            gap={1}
            sx={{ minHeight: 68, px: 0.5, py: 1.25 }}
          >
            <Typography sx={{ color: "#4E5951", fontSize: 10 }}>
              {loading ? "Loading care schedules…" : "Care schedule data is unavailable."}
            </Typography>
            {!loading && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddOutlinedIcon sx={{ fontSize: "14px !important" }} />}
                onClick={() =>
                  navigate(`/farms/${farmId}/health-records/treatments-vaccinations`)
                }
                sx={{
                  px: 1,
                  py: 0.5,
                  borderRadius: 999,
                  fontSize: 9,
                  fontWeight: 600,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Add reminder
              </Button>
            )}
          </Stack>
        )}
      </Box>
      <ButtonBase
        onClick={() => navigate(`/farms/${farmId}/health-records/treatments-vaccinations`)}
        sx={{
          width: "100%",
          minHeight: 38,
          display: "flex",
          justifyContent: "flex-start",
          gap: 0.6,
          px: 1.75,
          borderTop: "1px solid",
          borderColor: "divider",
          color: "primary.main",
          fontSize: 9,
          fontWeight: 600,
          "&:hover": { bgcolor: "background.subtle" },
          "&.Mui-focusVisible": {
            outline: "2px solid",
            outlineColor: "secondary.main",
            outlineOffset: -2,
          },
        }}
      >
        View full schedule
        <ArrowForwardIcon sx={{ fontSize: 14 }} />
      </ButtonBase>
    </Paper>
  );
}
