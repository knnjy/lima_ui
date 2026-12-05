import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FarmOverviewBanner } from "../../../livestockManagement/presentations/components/FarmOverviewBanner";
import { tokens } from "../../../../shared/theme/tokens";
import {
  healthCatalogRepositoriesImpl,
} from "../../model/repositories/healthCatalogRepositoriesImpl";
import { vaccinationScheduleRepositoriesImpl } from "../../model/repositories/vaccinationScheduleRepositoriesImpl";
import type {
  VaccinationScheduleCreate,
  VaccinationScheduleStatusUpdate,
} from "../../model/entities/vaccinationScheduleDTO";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(record: ApiRecord, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
}

function readRecords(response: unknown): ApiRecord[] {
  if (Array.isArray(response)) return response.filter(isRecord);
  if (!isRecord(response)) return [];
  for (const key of ["data", "schedules", "vaccination_schedules", "items", "results"]) {
    const value = response[key];
    if (Array.isArray(value)) return value.filter(isRecord);
    if (isRecord(value)) {
      const nested = readRecords(value);
      if (nested.length) return nested;
    }
  }
  return [];
}

export function TreatmentsVaccinationsView() {
  const navigate = useNavigate();
  const { farmId } = useParams<"farmId">();
  const observationsPath = `/farms/${farmId}/health-records`;
  const [schedules, setSchedules] = useState<ApiRecord[]>([]);
  const [vaccineNames, setVaccineNames] = useState<Map<string, string>>(new Map());
  const [addScheduleOpen, setAddScheduleOpen] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({ animal_id: "", vaccine_id: "", dosage: "", due_date: "", interval_days: "", remarks: "" });
  const [completingSchedule, setCompletingSchedule] = useState<ApiRecord | null>(null);
  const [completionForm, setCompletionForm] = useState({ vaccinated_on: new Date().toISOString().slice(0, 10), vaccinator: "", outcome: "", remarks: "" });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!farmId) return;
    setLoading(true);
    setLoadError(null);
    const [scheduleResult, vaccineResult] = await Promise.allSettled([
      vaccinationScheduleRepositoriesImpl.listSchedules(farmId),
      healthCatalogRepositoriesImpl.getVaccines(),
    ]);
    if (scheduleResult.status === "fulfilled") {
      setSchedules(readRecords(scheduleResult.value));
    } else {
      setLoadError(scheduleResult.reason instanceof Error ? scheduleResult.reason.message : "We couldn't load vaccination schedules.");
    }
    if (vaccineResult.status === "fulfilled") {
      const names = new Map(readRecords(vaccineResult.value).flatMap((vaccine) => {
        const id = readText(vaccine, "vaccine_id", "id");
        const name = readText(vaccine, "vaccine_name", "name", "label");
        return id && name ? [[id, name] as [string, string]] : [];
      }));
      setVaccineNames(names);
    }
    setLoading(false);
  }, [farmId]);

  useEffect(() => { void load(); }, [load]);
  const dueCount = schedules.filter((schedule) => {
    const status = readText(schedule, "status")?.toLowerCase();
    return status !== "done" && status !== "completed";
  }).length;

  const submitSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!farmId) return;
    setSavingSchedule(true);
    setScheduleError(null);
    const payload: VaccinationScheduleCreate = {
      animal_id: scheduleForm.animal_id.trim(),
      vaccine_id: scheduleForm.vaccine_id,
      dosage: scheduleForm.dosage.trim(),
      due_date: scheduleForm.due_date,
      interval_days: scheduleForm.interval_days ? Number(scheduleForm.interval_days) : null,
      remarks: scheduleForm.remarks.trim() || null,
    };
    try {
      await vaccinationScheduleRepositoriesImpl.createSchedule(farmId, payload);
      setAddScheduleOpen(false);
      setScheduleForm({ animal_id: "", vaccine_id: "", dosage: "", due_date: "", interval_days: "", remarks: "" });
      await load();
    } catch (error) {
      setScheduleError(error instanceof Error ? error.message : "We couldn't create the vaccination schedule.");
    } finally {
      setSavingSchedule(false);
    }
  };

  const submitCompletion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const scheduleId = completingSchedule && readText(completingSchedule, "vaccination_schedule_id", "schedule_id", "id");
    if (!farmId || !scheduleId) return;
    setSavingSchedule(true);
    setScheduleError(null);
    const payload: VaccinationScheduleStatusUpdate = { status: "done", ...completionForm };
    try {
      await vaccinationScheduleRepositoriesImpl.updateScheduleStatus(
        farmId,
        scheduleId,
        payload,
      );
      setCompletingSchedule(null);
      await load();
    } catch (error) {
      setScheduleError(error instanceof Error ? error.message : "We couldn't update the vaccination schedule.");
    } finally {
      setSavingSchedule(false);
    }
  };

  return (
    <Stack
      spacing={2.5}
      sx={{
        mx: { xs: -2, md: -4 },
        mt: { xs: -2, md: -4 },
        minHeight: "100%",
        p: { xs: 2, md: 4 },
        backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.78), rgba(247, 248, 242, 0.88)), url(${dashboardContentBackground})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
      <FarmOverviewBanner
        title="Health records"
        description="Monitor observations, treatments, and vaccinations across your farm."
      />

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography variant="overline" color="text.secondary" fontWeight={700}>
            Health &amp; care / Care records
          </Typography>
          <Typography variant="h5" component="h1" fontWeight={700} color="primary">
            Treatments &amp; vaccinations
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Review care actions separately from planned vaccinations and
            administered doses.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} disabled>
          Log treatment
        </Button>
      </Stack>

      {loadError && <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void load()}>Retry</Button>}>{loadError}</Alert>}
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
        {[
          {
            label: "Related observation",
            value: "None recorded",
            description: "No observation linked",
          },
          {
            label: "Care action recorded",
            value: String(schedules.length),
            description: "No treatment records",
          },
          {
            label: "Next vaccination due",
            value: dueCount ? String(dueCount) : "None",
            description: dueCount ? "Open vaccination schedules" : "No open schedules",
          },
        ].map((metric) => (
          <Paper key={metric.label} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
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

      <Stack
        direction="row"
        spacing={1}
        role="tablist"
        aria-label="Health record types"
        sx={{ flexWrap: "wrap" }}
      >
        <Button
          role="tab"
          aria-selected={false}
          variant="outlined"
          onClick={() => navigate(observationsPath)}
          sx={{
            minHeight: 36,
            px: 1.5,
            borderRadius: 1.5,
            bgcolor: "background.paper",
            borderColor: "divider",
            color: "primary.main",
          }}
        >
          Observations
        </Button>
        <Button
          role="tab"
          aria-selected
          variant="contained"
          sx={{
            minHeight: 36,
            px: 1.5,
            borderRadius: 1.5,
            fontWeight: 600,
          }}
        >
          Treatments &amp; vaccinations
        </Button>
      </Stack>

      <Paper variant="outlined" sx={{ overflow: "hidden", borderRadius: 2 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "stretch", sm: "center" }}
          justifyContent="space-between"
          spacing={1}
          sx={{ p: 2 }}
        >
          <Box>
            <Typography variant="h6" component="h2" fontWeight={700}>
              Vaccination schedules
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Planned vaccine records and due dates
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setAddScheduleOpen(true)}>
            Add vaccination schedule
          </Button>
        </Stack>
        <TableContainer>
          <Table aria-label="Vaccination schedules">
            <TableHead
              sx={{
                bgcolor: tokens.colors.background.subtle,
                "& .MuiTableCell-root": {
                  color: "text.secondary",
                  fontSize: 11,
                  fontWeight: 700,
                  py: 1.25,
                  textTransform: "uppercase",
                },
              }}
            >
              <TableRow>
                <TableCell>Schedule</TableCell>
                <TableCell>Vaccine type</TableCell>
                <TableCell>Due date</TableCell>
                <TableCell>Interval</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <CircularProgress
                      size={24}
                      aria-label="Loading vaccination schedules"
                    />
                  </TableCell>
                </TableRow>
              )}
              {schedules.map((schedule, index) => {
                const vaccineId = readText(schedule, "vaccine_id");
                const vaccine = isRecord(schedule.vaccine) ? schedule.vaccine : null;
                return <TableRow key={readText(schedule, "vaccination_schedule_id", "schedule_id", "id") ?? index}>
                  <TableCell>{readText(schedule, "animal_name", "animal_identifier", "animal_id") ?? "Animal"}</TableCell>
                  <TableCell>{readText(schedule, "vaccine_name") ?? readText(vaccine ?? {}, "vaccine_name", "name") ?? (vaccineId ? vaccineNames.get(vaccineId) : null) ?? "Vaccine"}</TableCell>
                  <TableCell>{readText(schedule, "due_date") ?? "—"}</TableCell>
                  <TableCell>{readText(schedule, "interval_days") ? `${readText(schedule, "interval_days")} days` : "—"}</TableCell>
                  <TableCell>{readText(schedule, "status") ?? "Scheduled"}{readText(schedule, "status")?.toLowerCase() !== "done" && <Button size="small" onClick={() => { setScheduleError(null); setCompletingSchedule(schedule); }}>Mark done</Button>}</TableCell>
                </TableRow>;
              })}
              {!loading && schedules.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4 }}>No vaccination schedules have been recorded.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Paper variant="outlined" sx={{ overflow: "hidden", borderRadius: 2 }}>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" component="h2" fontWeight={700}>
            Treatment log
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Recorded care actions
          </Typography>
        </Box>
        <TableContainer>
          <Table aria-label="Treatment records">
            <TableHead
              sx={{
                bgcolor: tokens.colors.background.subtle,
                "& .MuiTableCell-root": {
                  color: "text.secondary",
                  fontSize: 11,
                  fontWeight: 700,
                  py: 1.25,
                  textTransform: "uppercase",
                },
              }}
            >
              <TableRow>
                <TableCell>Treatment / record</TableCell>
                <TableCell>Related sign</TableCell>
                <TableCell>Status / time</TableCell>
                <TableCell>Recorded by</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                  Treatment records are not available in the supplied API collection.
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Alert
        icon={<InfoOutlinedIcon />}
        severity="info"
        sx={{
          bgcolor: tokens.colors.background.subtle,
          border: "1px solid",
          borderColor: "divider",
          color: "text.primary",
          "& .MuiAlert-icon": { color: "secondary.dark" },
        }}
      >
        <Typography variant="subtitle2" fontWeight={700}>
          Schedule versus administration
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          A scheduled vaccine is not a completed dose. Keep the due date,
          planned vaccine, dose, interval, and schedule status in the plan.
          Record the actual vaccinator, dose given, outcome, and remarks only
          after administration. A treatment can link to its observation,
          symptom, and vaccine schedule when applicable.
        </Typography>
      </Alert>

      <Dialog
        open={addScheduleOpen}
        onClose={() => !savingSchedule && setAddScheduleOpen(false)}
        fullWidth
        maxWidth="md"
        sx={{
          "& .MuiDialog-paper": {
            maxWidth: 720,
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle sx={{ px: 3, pt: 2.5, pb: 1 }}>
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="h6" component="h2" fontWeight={700}>
                Add a vaccination schedule
              </Typography>
              <Typography variant="caption" color="text.secondary">
                * Required fields
              </Typography>
            </Box>
            <IconButton
              aria-label="Close vaccination schedule form"
              onClick={() => setAddScheduleOpen(false)}
              disabled={savingSchedule}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <form onSubmit={(event) => void submitSchedule(event)}>
          <DialogContent sx={{ px: 3, py: 2 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  sm: "repeat(2, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              <TextField
                required
                fullWidth
                label="Animal ID"
                value={scheduleForm.animal_id}
                onChange={(event) =>
                  setScheduleForm((current) => ({
                    ...current,
                    animal_id: event.target.value,
                  }))
                }
              />
              <TextField
                required
                fullWidth
                select
                SelectProps={{ native: true }}
                label="Vaccine"
                InputLabelProps={{ shrink: true }}
                value={scheduleForm.vaccine_id}
                onChange={(event) =>
                  setScheduleForm((current) => ({
                    ...current,
                    vaccine_id: event.target.value,
                  }))
                }
              >
                <option value="" disabled>
                  Select a vaccine
                </option>
                {[...vaccineNames].map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </TextField>
              <TextField
                required
                fullWidth
                label="Dosage"
                value={scheduleForm.dosage}
                onChange={(event) =>
                  setScheduleForm((current) => ({
                    ...current,
                    dosage: event.target.value,
                  }))
                }
              />
              <TextField
                required
                fullWidth
                type="date"
                label="Due date"
                InputLabelProps={{ shrink: true }}
                value={scheduleForm.due_date}
                onChange={(event) =>
                  setScheduleForm((current) => ({
                    ...current,
                    due_date: event.target.value,
                  }))
                }
              />
              <TextField
                fullWidth
                type="number"
                label="Interval (days)"
                inputProps={{ min: 1, step: 1 }}
                value={scheduleForm.interval_days}
                onChange={(event) =>
                  setScheduleForm((current) => ({
                    ...current,
                    interval_days: event.target.value,
                  }))
                }
              />
              <TextField
                fullWidth
                label="Remarks"
                multiline
                minRows={2}
                value={scheduleForm.remarks}
                onChange={(event) =>
                  setScheduleForm((current) => ({
                    ...current,
                    remarks: event.target.value,
                  }))
                }
                sx={{ gridColumn: "1 / -1" }}
              />
            </Box>
            {vaccineNames.size === 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                The vaccine catalog is empty or unavailable. Reload the page
                after checking the API.
              </Alert>
            )}
            {scheduleError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {scheduleError}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1.5 }}>
            <Button
              variant="outlined"
              onClick={() => setAddScheduleOpen(false)}
              disabled={savingSchedule}
              sx={{ flex: 1, minHeight: 40 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={savingSchedule || vaccineNames.size === 0}
              sx={{ flex: 1, minHeight: 40 }}
            >
              {savingSchedule ? "Saving…" : "Save schedule"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={Boolean(completingSchedule)} onClose={() => !savingSchedule && setCompletingSchedule(null)} fullWidth maxWidth="sm">
        <DialogTitle>Record vaccination</DialogTitle>
        <form onSubmit={(event) => void submitCompletion(event)}>
          <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
            <TextField required type="date" label="Vaccinated on" InputLabelProps={{ shrink: true }} value={completionForm.vaccinated_on} onChange={(event) => setCompletionForm((current) => ({ ...current, vaccinated_on: event.target.value }))} />
            <TextField required label="Vaccinator" value={completionForm.vaccinator} onChange={(event) => setCompletionForm((current) => ({ ...current, vaccinator: event.target.value }))} />
            <TextField label="Outcome" value={completionForm.outcome} onChange={(event) => setCompletionForm((current) => ({ ...current, outcome: event.target.value }))} />
            <TextField label="Remarks" multiline value={completionForm.remarks} onChange={(event) => setCompletionForm((current) => ({ ...current, remarks: event.target.value }))} />
            {scheduleError && <Alert severity="error">{scheduleError}</Alert>}
          </Stack></DialogContent>
          <DialogActions><Button onClick={() => setCompletingSchedule(null)} disabled={savingSchedule}>Cancel</Button><Button type="submit" variant="contained" disabled={savingSchedule}>{savingSchedule ? "Saving…" : "Mark done"}</Button></DialogActions>
        </form>
      </Dialog>

    </Stack>
  );
}
