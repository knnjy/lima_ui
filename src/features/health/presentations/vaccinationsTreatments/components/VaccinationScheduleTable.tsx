import AddIcon from "@mui/icons-material/Add";
import {
  Box,
  Button,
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
import { tokens } from "../../../../../shared/theme/tokens";
import { isRecord, readText, type ApiRecord } from "./apiRecords";

interface Props {
  schedules: ApiRecord[];
  vaccineNames: Map<string, string>;
  loading: boolean;
  onAddSchedule?: () => void;
  onMarkDone?: (schedule: ApiRecord) => void;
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

export function VaccinationScheduleTable({
  schedules,
  vaccineNames,
  loading,
  onAddSchedule,
  onMarkDone,
}: Props) {
  return (
    <Paper variant="outlined" sx={{ overflow: "hidden", borderRadius: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={1}
        sx={{
          p: 2,
          bgcolor: "primary.main",
          color: "common.white",
        }}
      >
        <Box>
          <Typography
            variant="h6"
            component="h2"
            fontWeight={700}
            color="common.white"
          >
            Vaccination schedules
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
            Planned vaccine records and due dates
          </Typography>
        </Box>
        {onAddSchedule && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onAddSchedule}
            sx={{
              alignSelf: { xs: "flex-start", sm: "center" },
              bgcolor: "common.white",
              color: "primary.main",
              "&:hover": { bgcolor: "grey.100" },
            }}
          >
            Add vaccination schedule
          </Button>
        )}
      </Stack>
      <TableContainer>
        <Table aria-label="Vaccination schedules">
          <TableHead sx={tableHeadSx}>
            <TableRow>
              <TableCell>Schedule</TableCell>
              <TableCell>Vaccine type</TableCell>
              <TableCell>Due date</TableCell>
              <TableCell>Interval</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {schedules.map((schedule, index) => {
              const vaccineId = readText(schedule, "vaccine_id");
              const vaccine = isRecord(schedule.vaccine) ? schedule.vaccine : null;
              const status = readText(schedule, "status");

              return (
                <TableRow
                  key={
                    readText(
                      schedule,
                      "vaccination_schedule_id",
                      "schedule_id",
                      "id",
                    ) ?? index
                  }
                >
                  <TableCell>
                    {readText(
                      schedule,
                      "animal_name",
                      "animal_identifier",
                      "animal_id",
                    ) ?? "Animal"}
                  </TableCell>
                  <TableCell>
                    {readText(schedule, "vaccine_name") ??
                      readText(vaccine ?? {}, "vaccine_name", "name") ??
                      (vaccineId ? vaccineNames.get(vaccineId) : null) ??
                      "Vaccine"}
                  </TableCell>
                  <TableCell>{readText(schedule, "due_date") ?? "—"}</TableCell>
                  <TableCell>
                    {readText(schedule, "interval_days")
                      ? `${readText(schedule, "interval_days")} days`
                      : "—"}
                  </TableCell>
                  <TableCell>
                    {status ?? "Scheduled"}
                    {status?.toLowerCase() !== "done" && (
                      <Button
                        size="small"
                        disabled={!onMarkDone}
                        title={
                          onMarkDone
                            ? undefined
                            : "Schedule completion is temporarily unavailable."
                        }
                        onClick={() => onMarkDone?.(schedule)}
                      >
                        Mark done
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {!loading && schedules.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  No vaccination schedules have been recorded.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
