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
import type { AnimalGroupRecord } from "../../../animalGroup/model/entities/AnimalGroup";
import { supabaseAnimalGroupRepository } from "../../../animalGroup/model/repositories/supabaseAnimalGroupRepository";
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

interface AnimalGroupOption {
  id: string;
  name: string;
}

const ANIMAL_GROUPS_PAGE_SIZE = 10;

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

function getAnimalGroupOptions(groups: AnimalGroupRecord[]): AnimalGroupOption[] {
  return groups.flatMap((group) => {
    const id = readText(group.animal_group_id) ?? readText(group.id);
    if (!id) return [];

    return [
      {
        id,
        name: readText(group.group_name) ?? `Group ${id}`,
      },
    ];
  });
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
  const [groupLoadError, setGroupLoadError] = useState<string | null>(null);
  const [speciesOptions, setSpeciesOptions] = useState<SpeciesRecord[]>([]);
  const [groupOptions, setGroupOptions] = useState<AnimalGroupOption[]>([]);
  const [speciesLoading, setSpeciesLoading] = useState(false);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [form, setForm] = useState(() => getInitialForm(animal));
  const { saving, formError, saveAnimal, clearError, reportError } =
    useAnimalFormViewModel({ mode, farmId, animalId, onSaved, onClose });

  useEffect(() => {
    if (open) {
      setForm(getInitialForm(animal));
      clearError();
      setGroupLoadError(null);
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

  useEffect(() => {
    if (!open) return;
    let active = true;
    setGroupsLoading(true);
    void (async () => {
      const firstPage = await supabaseAnimalGroupRepository.getMyAnimalGroups(
        farmId,
        1,
        ANIMAL_GROUPS_PAGE_SIZE,
      );
      const remainingPages = await Promise.all(
        Array.from(
          { length: Math.max(0, firstPage.meta.total_pages - 1) },
          (_, index) =>
            supabaseAnimalGroupRepository.getMyAnimalGroups(
              farmId,
              index + 2,
              ANIMAL_GROUPS_PAGE_SIZE,
            ),
        ),
      );
      return [
        ...firstPage.data,
        ...remainingPages.flatMap((page) => page.data),
      ];
    })()
      .then((groups) => {
        if (active) {
          setGroupOptions(getAnimalGroupOptions(groups));
          setGroupLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setGroupLoadError(
            error instanceof Error
              ? error.message
              : "We couldn't load animal groups.",
          );
        }
      })
      .finally(() => {
        if (active) setGroupsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [farmId, open]);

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
            {groupLoadError && (
              <Alert severity="warning">
                Animal groups could not be loaded. You can still save the animal
                without assigning a group.
              </Alert>
            )}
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
                  htmlFor="animal-group"
                  variant="body2"
                  fontWeight={500}
                >
                  Animal group (optional)
                </Typography>
                <TextField
                  id="animal-group"
                  fullWidth
                  size="small"
                  select
                  SelectProps={{ native: true }}
                  value={form.animal_group_id}
                  disabled={groupsLoading || groupOptions.length === 0}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      animal_group_id: event.target.value,
                    }))
                  }
                >
                  <option value="">Select an animal group</option>
                  {groupOptions.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </TextField>
              </Stack>
              <Stack spacing={0.75}>
                <Typography
                  component="label"
                  htmlFor="animal-breed"
                  variant="body2"
                  fontWeight={500}
                >
                  Breed ID (optional)
                </Typography>
                <TextField
                  id="animal-breed"
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="Breed ID"
                  value={form.breed_id}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      breed_id: event.target.value,
                    }))
                  }
                />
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
