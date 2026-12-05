import CloseIcon from "@mui/icons-material/Close";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, type FormEvent } from "react";
import type { AnimalCatalogItem } from "../../../../livestockManagement/animal/model/entities/Animal";
import { supabaseAnimalRepository } from "../../../../livestockManagement/animal/model/repositories/supabaseAnimalRepository";
import type { AnimalGroupCatalogItem } from "../../../../livestockManagement/animalGroup/model/entities/AnimalGroup";
import { supabaseAnimalGroupRepository } from "../../../../livestockManagement/animalGroup/model/repositories/supabaseAnimalGroupRepository";
import type {
  VaccinationScheduleCreate,
  VaccinationScheduleStatusUpdate,
} from "../../../model/entities/vaccinationScheduleDTO";
import type { VaccineCatalogResponse } from "../../../model/entities/HealthCatalog";
import type { ApiRecord } from "./apiRecords";

type CompletionPayload = Omit<VaccinationScheduleStatusUpdate, "status">;

interface Props {
  farmId: string;
  addOpen: boolean;
  completingSchedule: ApiRecord | null;
  vaccineCatalog: VaccineCatalogResponse[];
  saving: boolean;
  error: string | null;
  onCloseAdd: () => void;
  onCloseCompletion?: () => void;
  onCreate: (payload: VaccinationScheduleCreate) => Promise<boolean>;
  onMarkDone?: (
    schedule: ApiRecord,
    payload: CompletionPayload,
  ) => Promise<boolean>;
}

const initialScheduleForm = {
  target_id: "",
  vaccine_id: "",
  dosage: "",
  due_date: "",
  interval_days: "",
  remarks: "",
};

function createInitialCompletionForm() {
  return {
    vaccinated_on: new Date().toISOString().slice(0, 10),
    vaccinator: "",
    outcome: "",
    remarks: "",
  };
}

export function VaccinationScheduleDialogs({
  farmId,
  addOpen,
  completingSchedule,
  vaccineCatalog,
  saving,
  error,
  onCloseAdd,
  onCloseCompletion,
  onCreate,
  onMarkDone,
}: Props) {
  const [scheduleForm, setScheduleForm] = useState(initialScheduleForm);
  const [targetType, setTargetType] = useState<"animal" | "group">("animal");
  const [animals, setAnimals] = useState<AnimalCatalogItem[]>([]);
  const [animalGroups, setAnimalGroups] = useState<AnimalGroupCatalogItem[]>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);
  const [targetLoadError, setTargetLoadError] = useState<string | null>(null);
  const [completionForm, setCompletionForm] = useState(
    createInitialCompletionForm,
  );
  const selectedSpeciesId =
    targetType === "animal"
      ? animals.find((animal) => animal.animal_id === scheduleForm.target_id)
          ?.species_id
      : animalGroups.find(
          (group) => group.animal_group_id === scheduleForm.target_id,
        )?.species_id;
  const applicableVaccines = vaccineCatalog.filter(
    (vaccine) =>
      vaccine.species_id === null ||
      (selectedSpeciesId !== null &&
        selectedSpeciesId !== undefined &&
        String(vaccine.species_id) === String(selectedSpeciesId)),
  );

  useEffect(() => {
    if (!addOpen || !farmId) return;

    let active = true;
    setLoadingTargets(true);
    setTargetLoadError(null);
    Promise.allSettled([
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
  }, [addOpen, farmId]);

  const submitSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: VaccinationScheduleCreate = {
      ...(targetType === "animal"
        ? { animal_id: scheduleForm.target_id }
        : { animal_group_id: scheduleForm.target_id }),
      vaccine_id: scheduleForm.vaccine_id,
      dosage: scheduleForm.dosage.trim(),
      due_date: scheduleForm.due_date,
      interval_days: scheduleForm.interval_days
        ? Number(scheduleForm.interval_days)
        : null,
      remarks: scheduleForm.remarks.trim() || null,
    };

    if (await onCreate(payload)) {
      onCloseAdd();
      setScheduleForm(initialScheduleForm);
      setTargetType("animal");
    }
  };

  const submitCompletion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!completingSchedule || !onMarkDone) return;

    if (await onMarkDone(completingSchedule, {
        ...completionForm,
      })) {
      onCloseCompletion?.();
    }
  };

  return (
    <>
      <Dialog
        open={addOpen}
        onClose={() => !saving && onCloseAdd()}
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
              onClick={onCloseAdd}
              disabled={saving}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <form onSubmit={(event) => void submitSchedule(event)}>
          <DialogContent sx={{ px: 3, py: 2 }}>
            {targetLoadError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {targetLoadError}
              </Alert>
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
                value={targetType}
                onChange={(event) => {
                  setTargetType(event.target.value as "animal" | "group");
                  setScheduleForm((current) => ({
                    ...current,
                    target_id: "",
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
                value={scheduleForm.target_id}
                onChange={(event) =>
                  setScheduleForm((current) => ({
                    ...current,
                    target_id: event.target.value,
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
                      const identifier = animal.identifier_number?.trim() ?? "";
                      const label =
                        name && identifier
                          ? `${name} · ${identifier}`
                          : name || identifier || "Unnamed animal";
                      return (
                        <option key={animal.animal_id} value={animal.animal_id}>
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
                {applicableVaccines.map((vaccine) => (
                  <option key={vaccine.vaccine_id} value={vaccine.vaccine_id}>
                    {vaccine.name}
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
            {applicableVaccines.length === 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                No vaccines are available for the selected species.
              </Alert>
            )}
            {!loadingTargets &&
              (targetType === "animal" ? animals.length : animalGroups.length) ===
                0 && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  No {targetType === "animal" ? "animals" : "animal groups"} are
                  available for this farm.
                </Alert>
              )}
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1.5 }}>
            <Button
              variant="outlined"
              onClick={onCloseAdd}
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
                applicableVaccines.length === 0 ||
                loadingTargets ||
                (targetType === "animal"
                  ? animals.length === 0
                  : animalGroups.length === 0)
              }
              sx={{ flex: 1, minHeight: 40 }}
            >
              {saving ? "Saving…" : "Save schedule"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(completingSchedule && onMarkDone)}
        onClose={() => !saving && onCloseCompletion?.()}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Record vaccination</DialogTitle>
        <form onSubmit={(event) => void submitCompletion(event)}>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                required
                type="date"
                label="Vaccinated on"
                InputLabelProps={{ shrink: true }}
                value={completionForm.vaccinated_on}
                onChange={(event) =>
                  setCompletionForm((current) => ({
                    ...current,
                    vaccinated_on: event.target.value,
                  }))
                }
              />
              <TextField
                required
                label="Vaccinator"
                value={completionForm.vaccinator}
                onChange={(event) =>
                  setCompletionForm((current) => ({
                    ...current,
                    vaccinator: event.target.value,
                  }))
                }
              />
              <TextField
                label="Outcome"
                value={completionForm.outcome}
                onChange={(event) =>
                  setCompletionForm((current) => ({
                    ...current,
                    outcome: event.target.value,
                  }))
                }
              />
              <TextField
                label="Remarks"
                multiline
                value={completionForm.remarks}
                onChange={(event) =>
                  setCompletionForm((current) => ({
                    ...current,
                    remarks: event.target.value,
                  }))
                }
              />
              {error && <Alert severity="error">{error}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => onCloseCompletion?.()} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : "Mark done"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
