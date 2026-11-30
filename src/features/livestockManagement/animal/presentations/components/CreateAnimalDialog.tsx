import AddIcon from "@mui/icons-material/Add";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, type FormEvent } from "react";
import type { CreateAnimalPayload } from "../../model/entities/Animal";
import { type SpeciesRecord } from "../../model/entities/Species";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";

interface Props {
  open: boolean;
  farmId: string;
  initialSpeciesId?: string;
  onClose: () => void;
  onCreated: () => Promise<void>;
}

interface AnimalForm {
  name: string;
  identifier_number: string;
  species_id: string;
  sex: string;
  birth_date: string;
  remarks: string;
  event_type: string;
  event_date: string;
  entry_remarks: string;
}

function createInitialForm(initialSpeciesId?: string): AnimalForm {
  const speciesId =
    initialSpeciesId && /^\d+$/.test(initialSpeciesId) ? initialSpeciesId : "1";

  return {
    name: "",
    identifier_number: "",
    species_id: speciesId,
    sex: "female",
    birth_date: "",
    remarks: "",
    event_type: "purchased",
    event_date: "",
    entry_remarks: "",
  };
}

export function CreateAnimalDialog({
  open,
  farmId,
  initialSpeciesId,
  onClose,
  onCreated,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [speciesOptions, setSpeciesOptions] = useState<SpeciesRecord[]>([]);
  const [speciesLoading, setSpeciesLoading] = useState(false);
  const [form, setForm] = useState(() => createInitialForm(initialSpeciesId));

  useEffect(() => {
    if (open) {
      setForm(createInitialForm(initialSpeciesId));
      setFormError(null);
    }
  }, [initialSpeciesId, open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setSpeciesLoading(true);
    void supabaseSpeciesRepository
      .getSpecies()
      .then((species) => {
        if (active) {
          setSpeciesOptions(species);
          if (species.length > 0) {
            setForm((current) => ({
              ...current,
              species_id: species.some(
                (item) => String(item.species_id) === current.species_id,
              )
                ? current.species_id
                : String(species[0].species_id),
            }));
          }
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setFormError(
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
  }, [open]);

  const createAnimal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    const payload: CreateAnimalPayload = {
      farm_id: farmId,
      species_id: Number(form.species_id),
      breed_id: null,
      animal_group_id: null,
      identifier_number: form.identifier_number,
      name: form.name,
      sex: form.sex,
      birth_date: form.birth_date,
      remarks: form.remarks,
      entry: {
        event_type: form.event_type,
        event_date: form.event_date,
        remarks: form.entry_remarks,
      },
    };

    try {
      await supabaseAnimalRepository.createAnimal(payload);
      await onCreated();
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "We couldn't add the animal.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>Add an animal</DialogTitle>
      <form onSubmit={(event) => void createAnimal(event)}>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              required
              label="Name"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
            />
            <TextField
              required
              label="Identifier number"
              value={form.identifier_number}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  identifier_number: event.target.value,
                }))
              }
            />
            <TextField
              required
              select
              SelectProps={{ native: true }}
              label="Species"
              value={form.species_id}
              disabled={speciesLoading || speciesOptions.length === 0}
              helperText={speciesLoading ? "Loading species…" : "Choose a species. Its numeric ID is sent to the API."}
              onChange={(event) =>
                setForm((current) => ({ ...current, species_id: event.target.value }))
              }
            >
              {speciesOptions.map((species) => (
                <option key={species.species_id} value={species.species_id}>
                  {species.species_name}
                </option>
              ))}
            </TextField>
            <TextField
              required
              select
              SelectProps={{ native: true }}
              label="Sex"
              value={form.sex}
              onChange={(event) =>
                setForm((current) => ({ ...current, sex: event.target.value }))
              }
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
            </TextField>
            <TextField
              required
              type="date"
              label="Birth date"
              InputLabelProps={{ shrink: true }}
              value={form.birth_date}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  birth_date: event.target.value,
                }))
              }
            />
            <TextField
              label="Remarks"
              multiline
              value={form.remarks}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  remarks: event.target.value,
                }))
              }
            />
            <Typography variant="subtitle2">Initial entry</Typography>
            <TextField
              required
              label="Event type"
              value={form.event_type}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  event_type: event.target.value,
                }))
              }
            />
            <TextField
              required
              type="date"
              label="Event date"
              InputLabelProps={{ shrink: true }}
              value={form.event_date}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  event_date: event.target.value,
                }))
              }
            />
            <TextField
              label="Entry remarks"
              multiline
              value={form.entry_remarks}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  entry_remarks: event.target.value,
                }))
              }
            />
            {formError && <Alert severity="error">{formError}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<AddIcon />}
            disabled={saving}
          >
            {saving ? "Saving…" : "Add animal"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
