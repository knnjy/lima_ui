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
import type { AnimalRecord } from "../../model/entities/Animal";
import type { SpeciesRecord } from "../../model/entities/Species";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";
import {
  useAnimalFormViewModel,
  type AnimalFormMode,
  type AnimalFormValues,
} from "../viewmodel/useAnimalFormViewModel";

interface Props {
  open: boolean;
  farmId: string;
  mode: AnimalFormMode;
  animal?: AnimalRecord;
  animalId?: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

function getInitialForm(animal?: AnimalRecord): AnimalFormValues {
  return {
    name: readText(animal?.name) ?? "",
    identifier_number: readText(animal?.identifier_number) ?? "",
    species_id: readText(animal?.species_id) ?? "",
    sex: readText(animal?.sex) ?? "",
    birth_date: readText(animal?.birth_date) ?? "",
    remarks: readText(animal?.remarks) ?? "",
    animal_group_id: readText(animal?.animal_group_id) ?? "",
    breed_id: readText(animal?.breed_id) ?? "",
    current_status: readText(animal?.current_status) ?? "active",
  };
}

function readText(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value).trim();
  return text || null;
}

export function AnimalFormDialog({
  open,
  farmId,
  mode,
  animal,
  animalId,
  onClose,
  onSaved,
}: Props) {
  const [speciesOptions, setSpeciesOptions] = useState<SpeciesRecord[]>([]);
  const [speciesLoading, setSpeciesLoading] = useState(false);
  const [form, setForm] = useState(() => getInitialForm(animal));
  const { saving, formError, saveAnimal, clearError, reportError } =
    useAnimalFormViewModel({ mode, farmId, animalId, onSaved, onClose });

  useEffect(() => {
    if (open) {
      setForm(getInitialForm(animal));
      clearError();
    }
  }, [animal, clearError, open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setSpeciesLoading(true);
    void supabaseSpeciesRepository
      .getSpecies()
      .then((species) => {
        if (active) {
          setSpeciesOptions(species);
          if (mode === "add") {
            setForm((current) => ({
              ...current,
              species_id: species.some(
                (item) => String(item.species_id) === current.species_id,
              )
                ? current.species_id
                : "",
            }));
          }
        }
      })
      .catch((error: unknown) => {
        if (active) {
          reportError(
            error instanceof Error
              ? error.message
              : "We couldn't load the species list.",
          );
        }
      })
      .finally(() => {
        if (active) setSpeciesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, open, reportError]);

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveAnimal(form);
  };

  const isUpdate = mode === "update";
  const title = isUpdate ? "Edit animal details" : "Add an animal";

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth="md"
      sx={{
        "& .MuiDialog-paper": {
          borderRadius: 3,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          pt: 3,
          px: { xs: 2.5, sm: 4 },
        }}
      >
        <Box>
          <Typography variant="h5" component="h2" fontWeight={700}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            * Required fields
          </Typography>
        </Box>
        <IconButton
          aria-label="Close dialog"
          onClick={onClose}
          disabled={saving}
          sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <form onSubmit={(event) => void submitForm(event)}>
        <DialogContent sx={{ px: { xs: 2.5, sm: 4 }, pt: 2 }}>
          <Stack spacing={2}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  sm: "repeat(2, minmax(0, 1fr))",
                },
                columnGap: 2.5,
                rowGap: 2,
              }}
            >
              <Stack spacing={0.75}>
                <Typography
                  component="label"
                  htmlFor="animal-identifier"
                  variant="body2"
                  fontWeight={500}
                >
                  Tag / identifier (optional)
                </Typography>
                <TextField
                  id="animal-identifier"
                  fullWidth
                  size="small"
                  placeholder="e.g. P221"
                  value={form.identifier_number}
                  InputProps={{ readOnly: isUpdate }}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      identifier_number: event.target.value,
                    }))
                  }
                />
              </Stack>
              <Stack spacing={0.75}>
                <Typography
                  component="label"
                  htmlFor="animal-sex"
                  variant="body2"
                  fontWeight={500}
                >
                  Sex *
                </Typography>
                <TextField
                  id="animal-sex"
                  fullWidth
                  size="small"
                  required
                  select
                  SelectProps={{ native: true }}
                  value={form.sex}
                  disabled={isUpdate}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      sex: event.target.value,
                    }))
                  }
                >
                  <option value="" disabled>
                    Select sex
                  </option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </TextField>
              </Stack>
              <Stack spacing={0.75}>
                <Typography
                  component="label"
                  htmlFor="animal-species"
                  variant="body2"
                  fontWeight={500}
                >
                  Species *
                </Typography>
                <TextField
                  id="animal-species"
                  fullWidth
                  size="small"
                  required
                  select
                  SelectProps={{ native: true }}
                  value={form.species_id}
                  disabled={isUpdate || speciesLoading || speciesOptions.length === 0}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      species_id: event.target.value,
                    }))
                  }
                >
                  <option value="" disabled>
                    Choose the species type
                  </option>
                  {speciesOptions.map((species) => (
                    <option key={species.species_id} value={species.species_id}>
                      {species.species_name}
                    </option>
                  ))}
                </TextField>
              </Stack>
              <Stack spacing={0.75}>
                <Typography
                  component="label"
                  htmlFor="animal-name"
                  variant="body2"
                  fontWeight={500}
                >
                  Name (optional)
                </Typography>
                <TextField
                  id="animal-name"
                  fullWidth
                  size="small"
                  placeholder="Animal's name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </Stack>
              <Stack spacing={0.75}>
                <Typography
                  component="label"
                  htmlFor="animal-birth-date"
                  variant="body2"
                  fontWeight={500}
                >
                  Birth date (optional)
                </Typography>
                <TextField
                  id="animal-birth-date"
                  fullWidth
                  size="small"
                  type="date"
                  value={form.birth_date}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      birth_date: event.target.value,
                    }))
                  }
                />
              </Stack>
              <Stack spacing={0.75} sx={{ gridColumn: "1 / -1" }}>
                <Typography component="label" htmlFor="animal-current-status" variant="body2" fontWeight={500}>
                  Current status
                </Typography>
                <TextField
                  id="animal-current-status"
                  select
                  SelectProps={{ native: true }}
                  fullWidth
                  size="small"
                  value={form.current_status}
                  onChange={(event) => setForm((current) => ({ ...current, current_status: event.target.value }))}
                >
                  <option value="active">Active</option>
                  <option value="sold">Sold</option>
                  <option value="deceased">Deceased</option>
                  <option value="transferred">Transferred</option>
                </TextField>
              </Stack>
              <Stack spacing={0.75} sx={{ gridColumn: "1 / -1" }}>
                <Typography
                  component="label"
                  htmlFor="animal-remarks"
                  variant="body2"
                  fontWeight={500}
                >
                  Remarks (optional)
                </Typography>
                <TextField
                  id="animal-remarks"
                  fullWidth
                  multiline
                  minRows={2}
                  placeholder="Add intake notes or other details..."
                  value={form.remarks}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      remarks: event.target.value,
                    }))
                  }
                />
              </Stack>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 1.5,
            px: { xs: 2.5, sm: 4 },
            pb: 3,
          }}
        >
          <Button
            variant="outlined"
            onClick={onClose}
            disabled={saving}
            sx={{ minHeight: 46 }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            sx={{ minHeight: 46 }}
          >
            {saving ? "Saving…" : isUpdate ? "Save changes" : "Save animal"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
