import AddIcon from "@mui/icons-material/Add";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import { useEffect, useState, type FormEvent } from "react";
import type { AnimalCatalogItem } from "../../../../livestockManagement/animal/model/entities/Animal";
import { supabaseAnimalRepository } from "../../../../livestockManagement/animal/model/repositories/supabaseAnimalRepository";
import type { AnimalGroupCatalogItem } from "../../../../livestockManagement/animalGroup/model/entities/AnimalGroup";
import { supabaseAnimalGroupRepository } from "../../../../livestockManagement/animalGroup/model/repositories/supabaseAnimalGroupRepository";
import { tokens } from "../../../../../shared/theme/tokens";
import type { VaccineCatalogResponse } from "../../../model/entities/HealthCatalog";
import type {
  VaccinationRecordCreate,
  VaccinationRecordListResponse,
} from "../../../model/entities/vaccinationScheduleDTO";
import type { ApiRecord } from "./apiRecords";
import { readText } from "./apiRecords";

interface Props {
  farmId: string;
  response: VaccinationRecordListResponse | null;
  vaccineNames: Map<string, string>;
  vaccineCatalog: VaccineCatalogResponse[];
  schedules: ApiRecord[];
  loading: boolean;
  error: string | null;
  saving: boolean;
  createError: string | null;
  onCreate: (payload: VaccinationRecordCreate) => Promise<boolean>;
}

type TargetType = "animal" | "group";

interface VaccinationFormState {
  target_id: string;
  schedule_id: string;
  vaccine_id: string;
  vaccinator: string;
  dosage_given: string;
  outcome: string;
  head_count_vaccinated: string;
  vaccinated_on: string;
  remarks: string;
}

function getTodayLocalDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createInitialForm(): VaccinationFormState {
  return {
    target_id: "",
    schedule_id: "",
    vaccine_id: "",
    vaccinator: "",
    dosage_given: "",
    outcome: "",
    head_count_vaccinated: "1",
    vaccinated_on: getTodayLocalDate(),
    remarks: "",
  };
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

function formatVaccinatedOn(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    date,
  );
}

export function VaccinationLog({
  farmId,
  response,
  vaccineNames,
  vaccineCatalog,
  schedules,
  loading,
  error,
  saving,
  createError,
  onCreate,
}: Props) {
  const records = response?.data ?? [];
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(createInitialForm);
  const [targetType, setTargetType] = useState<TargetType>("animal");
  const [animals, setAnimals] = useState<AnimalCatalogItem[]>([]);
  const [animalGroups, setAnimalGroups] = useState<AnimalGroupCatalogItem[]>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);
  const [targetLoadError, setTargetLoadError] = useState<string | null>(null);

  const selectedSpeciesId =
    targetType === "animal"
      ? animals.find((animal) => animal.animal_id === form.target_id)?.species_id
      : animalGroups.find(
          (group) => group.animal_group_id === form.target_id,
        )?.species_id;
  const applicableVaccines = vaccineCatalog.filter(
    (vaccine) =>
      vaccine.species_id === null ||
      (selectedSpeciesId !== null &&
        selectedSpeciesId !== undefined &&
        String(vaccine.species_id) === String(selectedSpeciesId)),
  );

  useEffect(() => {
    if (!dialogOpen || !farmId) return;

    let active = true;
    setAnimals([]);
    setAnimalGroups([]);
    setLoadingTargets(true);
    setTargetLoadError(null);
    void Promise.allSettled([
      supabaseAnimalRepository.getAnimalCatalog(farmId),
      supabaseAnimalGroupRepository.getAnimalGroupCatalog(farmId),
    ])
      .then(([animalsResult, groupsResult]) => {
        if (!active) return;

        const errors: string[] = [];
        if (animalsResult.status === "fulfilled") {
          setAnimals(animalsResult.value);
        } else {
          errors.push(
            animalsResult.reason instanceof Error
              ? `Animals: ${animalsResult.reason.message}`
              : "Could not load animals.",
          );
        }

        if (groupsResult.status === "fulfilled") {
          setAnimalGroups(groupsResult.value);
        } else {
          errors.push(
            groupsResult.reason instanceof Error
              ? `Animal groups: ${groupsResult.reason.message}`
              : "Could not load animal groups.",
          );
        }

        if (errors.length > 0) setTargetLoadError(errors.join(" "));
      })
      .finally(() => {
        if (active) setLoadingTargets(false);
      });

    return () => {
      active = false;
    };
  }, [dialogOpen, farmId]);

  const openDialog = () => {
    setForm(createInitialForm());
    setTargetType("animal");
    setTargetLoadError(null);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (!saving) setDialogOpen(false);
  };

  const submitRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: VaccinationRecordCreate = {
      ...(targetType === "animal"
        ? { animal_id: form.target_id }
        : { animal_group_id: form.target_id }),
      schedule_id: form.schedule_id || null,
      vaccine_id: form.vaccine_id,
      vaccinator: form.vaccinator.trim() || null,
      dosage_given: form.dosage_given.trim() || null,
      outcome: form.outcome.trim() || null,
      head_count_vaccinated: Number(form.head_count_vaccinated),
      vaccinated_on: form.vaccinated_on || getTodayLocalDate(),
      remarks: form.remarks.trim() || null,
    };

    if (await onCreate(payload)) {
      setDialogOpen(false);
      setForm(createInitialForm());
    }
  };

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
            Vaccination log
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
            {response?.meta.total ?? 0} administered{" "}
            {(response?.meta.total ?? 0) === 1 ? "vaccination" : "vaccinations"}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openDialog}
          disabled={!farmId}
          sx={{
            alignSelf: { xs: "flex-start", sm: "center" },
            bgcolor: "common.white",
            color: "primary.main",
            "&:hover": { bgcolor: "grey.100" },
          }}
        >
          Add vaccination record
        </Button>
      </Stack>
      {error && (
        <Alert severity="error" sx={{ mx: 2, mb: 2 }}>
          {error}
        </Alert>
      )}
      <TableContainer>
        <Table aria-label="Vaccination records">
          <TableHead sx={tableHeadSx}>
            <TableRow>
              <TableCell>Vaccine</TableCell>
              <TableCell>Animal / group</TableCell>
              <TableCell>Vaccinated on</TableCell>
              <TableCell>Dosage</TableCell>
              <TableCell>Head count</TableCell>
              <TableCell>Vaccinator</TableCell>
              <TableCell>Outcome</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.vaccination_id}>
                <TableCell>
                  {vaccineNames.get(record.vaccine_id) ?? record.vaccine_id}
                </TableCell>
                <TableCell>
                  {record.animal_id ?? record.animal_group_id ?? "—"}
                </TableCell>
                <TableCell>{formatVaccinatedOn(record.vaccinated_on)}</TableCell>
                <TableCell>{record.dosage_given ?? "—"}</TableCell>
                <TableCell>{record.head_count_vaccinated}</TableCell>
                <TableCell>{record.vaccinator ?? "—"}</TableCell>
                <TableCell>{record.outcome ?? "—"}</TableCell>
              </TableRow>
            ))}
            {loading && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    justifyContent="center"
                    alignItems="center"
                  >
                    <CircularProgress size={18} />
                    <Typography variant="body2">
                      Loading vaccination records…
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}
            {!loading && !error && records.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  No vaccination records have been recorded.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="md"
        sx={{
          "& .MuiDialog-paper": {
            maxWidth: 720,
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle>Add a vaccination record</DialogTitle>
        <form onSubmit={(event) => void submitRecord(event)}>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {targetLoadError && (
                <Alert severity="error">{targetLoadError}</Alert>
              )}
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
                  select
                  required
                  fullWidth
                  label="Target type"
                  SelectProps={{ native: true }}
                  InputLabelProps={{ shrink: true }}
                  value={targetType}
                  onChange={(event) => {
                    setTargetType(event.target.value as TargetType);
                    setForm((current) => ({
                      ...current,
                      target_id: "",
                      schedule_id: "",
                      vaccine_id: "",
                    }));
                  }}
                >
                  <option value="animal">Individual animal</option>
                  <option value="group">Animal group</option>
                </TextField>
                <TextField
                  select
                  required
                  fullWidth
                  label={targetType === "animal" ? "Animal" : "Animal group"}
                  SelectProps={{ native: true }}
                  InputLabelProps={{ shrink: true }}
                  value={form.target_id}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      target_id: event.target.value,
                      schedule_id: "",
                      vaccine_id: "",
                    }))
                  }
                >
                  <option value="" disabled>
                    {loadingTargets
                      ? "Loading..."
                      : `Select ${targetType === "animal" ? "an animal" : "an animal group"}`}
                  </option>
                  {targetType === "animal"
                    ? animals.map((animal) => {
                        const name = animal.name?.trim() ?? "";
                        const identifier =
                          animal.identifier_number?.trim() ?? "";
                        const label =
                          name && identifier
                            ? `${name} · ${identifier}`
                            : name || identifier || "Unnamed animal";
                        return (
                          <option
                            key={animal.animal_id}
                            value={animal.animal_id}
                          >
                            {label}
                          </option>
                        );
                      })
                    : animalGroups.map((group) => (
                        <option
                          key={group.animal_group_id}
                          value={group.animal_group_id}
                        >
                          {group.group_name}
                        </option>
                      ))}
                </TextField>
                <TextField
                  select
                  fullWidth
                  label="Related schedule (optional)"
                  SelectProps={{ native: true }}
                  InputLabelProps={{ shrink: true }}
                  value={form.schedule_id}
                  onChange={(event) => {
                    const scheduleId = event.target.value;
                    const schedule = schedules.find(
                      (item) =>
                        readText(
                          item,
                          "schedule_id",
                          "vaccination_schedule_id",
                          "id",
                        ) === scheduleId,
                    );
                    const animalId = schedule
                      ? readText(schedule, "animal_id")
                      : null;
                    const groupId = schedule
                      ? readText(schedule, "animal_group_id")
                      : null;
                    setForm((current) => ({
                      ...current,
                      schedule_id: scheduleId,
                      target_id: groupId ?? animalId ?? current.target_id,
                      vaccine_id:
                        (schedule && readText(schedule, "vaccine_id")) ??
                        current.vaccine_id,
                    }));
                    if (groupId) setTargetType("group");
                    else if (animalId) setTargetType("animal");
                  }}
                >
                  <option value="">No schedule</option>
                  {schedules.map((schedule, index) => {
                    const scheduleId = readText(
                      schedule,
                      "schedule_id",
                      "vaccination_schedule_id",
                      "id",
                    );
                    if (!scheduleId) return null;
                    const vaccineId = readText(schedule, "vaccine_id");
                    const targetName =
                      readText(
                        schedule,
                        "animal_name",
                        "animal_identifier",
                        "group_name",
                      ) ??
                      readText(schedule, "animal_id", "animal_group_id") ??
                      "Target";
                    const vaccineName = vaccineId
                      ? vaccineNames.get(vaccineId) ?? "Vaccine"
                      : "Vaccine";
                    return (
                      <option key={scheduleId || index} value={scheduleId}>
                        {vaccineName} · {targetName}
                      </option>
                    );
                  })}
                </TextField>
                <TextField
                  select
                  required
                  fullWidth
                  label="Vaccine"
                  SelectProps={{ native: true }}
                  InputLabelProps={{ shrink: true }}
                  value={form.vaccine_id}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      vaccine_id: event.target.value,
                      schedule_id: "",
                    }))
                  }
                >
                  <option value="" disabled>
                    Select a vaccine
                  </option>
                  {applicableVaccines.map((vaccine) => (
                    <option key={vaccine.vaccine_id} value={vaccine.vaccine_id}>
                      {vaccine.name}
                    </option>
                  ))}
                </TextField>
                <TextField
                  fullWidth
                  label="Vaccinator"
                  value={form.vaccinator}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      vaccinator: event.target.value,
                    }))
                  }
                />
                <TextField
                  fullWidth
                  label="Dosage given"
                  value={form.dosage_given}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      dosage_given: event.target.value,
                    }))
                  }
                />
                <TextField
                  fullWidth
                  label="Outcome"
                  value={form.outcome}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      outcome: event.target.value,
                    }))
                  }
                />
                <TextField
                  required
                  fullWidth
                  type="number"
                  label="Head count vaccinated"
                  inputProps={{ min: 1, step: 1 }}
                  value={form.head_count_vaccinated}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      head_count_vaccinated: event.target.value,
                    }))
                  }
                />
                <TextField
                  fullWidth
                  type="date"
                  label="Vaccinated on"
                  InputLabelProps={{ shrink: true }}
                  value={form.vaccinated_on}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      vaccinated_on: event.target.value,
                    }))
                  }
                />
                <TextField
                  fullWidth
                  label="Remarks"
                  multiline
                  minRows={2}
                  value={form.remarks}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      remarks: event.target.value,
                    }))
                  }
                  sx={{ gridColumn: "1 / -1" }}
                />
              </Box>
              {applicableVaccines.length === 0 && (
                <Alert severity="warning">
                  No vaccines are available for the selected species.
                </Alert>
              )}
              {!loadingTargets &&
                (targetType === "animal" ? animals.length : animalGroups.length) ===
                  0 && (
                  <Alert severity="warning">
                    No {targetType === "animal" ? "animals" : "animal groups"} are
                    available for this farm.
                  </Alert>
                )}
              {createError && <Alert severity="error">{createError}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1.5 }}>
            <Button
              variant="outlined"
              onClick={closeDialog}
              disabled={saving}
              sx={{ flex: 1, minHeight: 40 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={
                saving ||
                loadingTargets ||
                applicableVaccines.length === 0 ||
                (targetType === "animal"
                  ? animals.length === 0
                  : animalGroups.length === 0)
              }
              sx={{ flex: 1, minHeight: 40 }}
            >
              {saving ? "Saving…" : "Save vaccination"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Paper>
  );
}
