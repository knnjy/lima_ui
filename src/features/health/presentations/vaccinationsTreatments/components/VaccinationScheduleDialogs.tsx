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
import { useState, type FormEvent } from "react";
import type {
  CreateVaccinationSchedulePayload,
  UpdateVaccinationScheduleStatusPayload,
} from "../../../model/repositories/HealthRepository";
import type { ApiRecord } from "./apiRecords";

type CompletionPayload = Omit<UpdateVaccinationScheduleStatusPayload, "status">;

interface Props {
  addOpen: boolean;
  completingSchedule: ApiRecord | null;
  vaccineNames: Map<string, string>;
  saving: boolean;
  error: string | null;
  onCloseAdd: () => void;
  onCloseCompletion: () => void;
  onCreate: (payload: CreateVaccinationSchedulePayload) => Promise<boolean>;
  onMarkDone: (
    schedule: ApiRecord,
    payload: CompletionPayload,
  ) => Promise<boolean>;
}

const initialScheduleForm = {
  animal_id: "",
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
  addOpen,
  completingSchedule,
  vaccineNames,
  saving,
  error,
  onCloseAdd,
  onCloseCompletion,
  onCreate,
  onMarkDone,
}: Props) {
  const [scheduleForm, setScheduleForm] = useState(initialScheduleForm);
  const [completionForm, setCompletionForm] = useState(
    createInitialCompletionForm,
  );

  const submitSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: CreateVaccinationSchedulePayload = {
      animal_id: scheduleForm.animal_id.trim(),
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
    }
  };

  const submitCompletion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!completingSchedule) return;

    if (
      await onMarkDone(completingSchedule, {
        ...completionForm,
      })
    ) {
      onCloseCompletion();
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
              disabled={saving || vaccineNames.size === 0}
              sx={{ flex: 1, minHeight: 40 }}
            >
              {saving ? "Saving…" : "Save schedule"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(completingSchedule)}
        onClose={() => !saving && onCloseCompletion()}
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
            <Button onClick={onCloseCompletion} disabled={saving}>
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
