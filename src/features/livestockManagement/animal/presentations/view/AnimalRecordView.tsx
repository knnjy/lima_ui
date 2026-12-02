import {
  ArrowBack as ArrowBackIcon,
  EditOutlined as EditOutlinedIcon,
  PetsOutlined as PetsOutlinedIcon,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { tokens } from "../../../../../shared/theme/tokens";
import {
  type AnimalLifecycleEvent,
  type AnimalRecord,
  type UpdateAnimalPayload,
} from "../../model/entities/Animal";
import {
  speciesNameForId,
  type SpeciesRecord,
} from "../../model/entities/Species";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";

type LoadStatus = "loading" | "ready" | "error" | "notFound";

interface AnimalEditForm {
  species_id: string;
  breed_id: string;
  animal_group_id: string;
  identifier_number: string;
  name: string;
  sex: string;
  birth_date: string;
  remarks: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return null;
}

function readAnimalField(animal: AnimalRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = animal[key];
    const text = readText(value);
    if (text) return text;
    if (isRecord(value)) {
      const nestedText =
        readText(value.name) ??
        readText(value.label) ??
        readText(value.status) ??
        readText(value.description) ??
        readText(value.group_name);
      if (nestedText) return nestedText;
    }
  }
  return null;
}

function getAnimalId(animal: AnimalRecord): string | null {
  return readText(animal.animal_id) ?? readText(animal.id);
}

function toEditForm(
  animal: AnimalRecord,
  speciesId: string,
): AnimalEditForm {
  return {
    species_id: readText(animal.species_id) ?? speciesId,
    breed_id: readText(animal.breed_id) ?? "",
    animal_group_id: readText(animal.animal_group_id) ?? "",
    identifier_number: readText(animal.identifier_number) ?? "",
    name: readText(animal.name) ?? "",
    sex: readText(animal.sex) ?? "",
    birth_date: readText(animal.birth_date) ?? "",
    remarks: readText(animal.remarks) ?? "",
  };
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getAge(value: string | null): string | null {
  if (!value) return null;
  const birthDate = new Date(value);
  if (Number.isNaN(birthDate.getTime())) return null;

  const today = new Date();
  if (birthDate > today) return null;

  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  if (today.getDate() < birthDate.getDate()) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const yearLabel = `${years} ${years === 1 ? "year" : "years"}`;
  const monthLabel = `${months} ${months === 1 ? "month" : "months"}`;
  return `${yearLabel}, ${monthLabel}`;
}

function formatDateTime(value: unknown): string | null {
  const text = readText(value);
  if (!text) return null;
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function AnimalRecordView() {
  const { farmId = "", speciesId = "", animalId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState<AnimalRecord | null>(null);
  const [history, setHistory] = useState<AnimalLifecycleEvent[]>([]);
  const [species, setSpecies] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<AnimalEditForm>({
    species_id: "",
    breed_id: "",
    animal_group_id: "",
    identifier_number: "",
    name: "",
    sex: "",
    birth_date: "",
    remarks: "",
  });
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    setLoadError(null);
    try {
      const response = await supabaseAnimalRepository.getAnimalById(animalId);
      if (!response.data || getAnimalId(response.data) !== animalId) {
        setAnimal(null);
        setHistory([]);
        setStatus("notFound");
        return;
      }

      setAnimal(response.data);
      setHistory(response.history);
      try {
        setSpecies(await supabaseSpeciesRepository.getSpecies());
      } catch {
        setSpecies([]);
      }
      setStatus("ready");
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "We couldn't load this animal record.",
      );
      setStatus("error");
    }
  }, [animalId, farmId, speciesId]);

  useEffect(() => {
    void load();
  }, [load]);

  const animalName = readText(animal?.name) ?? "Animal record";
  const identifier =
    readAnimalField(animal ?? {}, ["identifier_number", "tag"]) ?? "No identifier";
  const speciesName =
    speciesNameForId(species, speciesId) ??
    searchParams.get("name") ??
    readAnimalField(animal ?? {}, ["species_name"]) ??
    `Species ${speciesId}`;
  const breed = readAnimalField(animal ?? {}, [
    "breed_name",
    "breed",
    "breed_id",
  ]);
  const sex = readAnimalField(animal ?? {}, ["sex"]);
  const group = readAnimalField(animal ?? {}, [
    "animal_group_name",
    "group_name",
    "animal_group",
    "animal_group_id",
  ]);
  const currentStatus = readAnimalField(animal ?? {}, [
    "current_status",
    "status",
  ]);
  const birthDate = readText(animal?.birth_date);
  const birthDateLabel = formatDate(birthDate);

  const goBack = () => {
    const name = searchParams.get("name");
    const query = name ? `?name=${encodeURIComponent(name)}` : "";
    navigate(
      `/farms/${farmId}/livestock/animals/${encodeURIComponent(speciesId)}${query}`,
    );
  };

  const openEdit = () => {
    if (!animal) return;
    setEditForm(toEditForm(animal, speciesId));
    setEditError(null);
    setEditOpen(true);
  };

  const saveChanges = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = animal ? getAnimalId(animal) : null;
    if (!id) {
      setEditError("This animal is missing an ID and cannot be updated.");
      return;
    }

    const payload: UpdateAnimalPayload = {
      species_id: Number(editForm.species_id),
      breed_id: editForm.breed_id ? Number(editForm.breed_id) : null,
      animal_group_id: editForm.animal_group_id.trim() || null,
      identifier_number: editForm.identifier_number.trim(),
      name: editForm.name.trim(),
      sex: editForm.sex.trim(),
      birth_date: editForm.birth_date,
      remarks: editForm.remarks.trim(),
    };

    setSaving(true);
    setEditError(null);
    try {
      await supabaseAnimalRepository.updateAnimal(id, payload);
      setEditOpen(false);
      await load();
    } catch (error) {
      setEditError(
        error instanceof Error
          ? error.message
          : "We couldn't update this animal.",
      );
    } finally {
      setSaving(false);
    }
  };

  const detailFields = animal
    ? [
        ["Identifier number", readAnimalField(animal, ["identifier_number", "tag"])],
        ["Animal record", getAnimalId(animal)],
        ["Current status", currentStatus],
        ["Species", speciesName],
        ["Breed", breed],
        ["Sex", sex],
        ["Birth date", birthDateLabel],
        ["Age", getAge(birthDate)],
        ["Current group", group],
      ].filter((field): field is [string, string] => Boolean(field[1]))
    : [];
  const createdAt = formatDateTime(animal?.created_at);
  const updatedAt = formatDateTime(animal?.updated_at);

  return (
    <Stack spacing={2} sx={{ maxWidth: 1180, mx: "auto", pb: 2 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={goBack}
        variant="text"
        color="inherit"
        sx={{ alignSelf: "flex-start", px: 0 }}
      >
        Back to {speciesName.toLowerCase()}
      </Button>

      {status === "loading" && (
        <Stack direction="row" spacing={2} alignItems="center" role="status">
          <CircularProgress size={20} />
          <Typography>Loading animal record…</Typography>
        </Stack>
      )}
      {status === "error" && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void load()}>
              Try again
            </Button>
          }
        >
          {loadError ?? "We couldn't load this animal record."}
        </Alert>
      )}
      {status === "notFound" && (
        <Alert
          severity="warning"
          sx={{
            bgcolor: "#FFF8EC",
            border: "1px solid #F0DFC2",
            color: "#8D4B08",
            "& .MuiAlert-icon": { color: tokens.colors.accent.orange },
          }}
        >
          This animal record could not be found.
        </Alert>
      )}

      {status === "ready" && animal && (
        <>
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ fontWeight: 700, letterSpacing: "0.08em" }}
          >
            Animals &amp; registry / individual record
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={2}
            sx={{ mb: 1 }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                display: "grid",
                placeItems: "center",
                flex: "0 0 auto",
                borderRadius: 3,
                bgcolor: tokens.colors.background.subtle,
                color: "primary.main",
              }}
            >
              <PetsOutlinedIcon fontSize="large" />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="h4"
                component="h1"
                color="primary"
                fontWeight={700}
              >
                {animalName}
                <Typography
                  component="span"
                  color="text.secondary"
                  fontSize="0.45em"
                  fontWeight={500}
                  sx={{ ml: 1 }}
                >
                  {identifier}
                </Typography>
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {[speciesName, breed, sex, group]
                  .filter((value): value is string => Boolean(value))
                  .join(" · ")}
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<EditOutlinedIcon />}
              onClick={openEdit}
              sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
            >
              Edit animal details
            </Button>
          </Stack>

          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              sx={{ mb: 1.5 }}
            >
              <Box>
                <Typography variant="h6" component="h2" fontWeight={700}>
                  Animal Details
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Identity &amp; registration
                </Typography>
              </Box>
              {currentStatus && (
                <Chip
                  size="small"
                  label={currentStatus}
                  sx={{
                    bgcolor: tokens.colors.background.subtle,
                    color: tokens.colors.accent.green,
                    border: 0,
                    fontWeight: 600,
                  }}
                />
              )}
            </Stack>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",
                  md: "repeat(3, minmax(0, 1fr))",
                },
                columnGap: 3,
              }}
            >
              {detailFields.map(([label, value]) => (
                <Box
                  key={label}
                  sx={{ py: 1.5, borderTop: 1, borderColor: "divider" }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    sx={{ mb: 0.5 }}
                  >
                    {label}
                  </Typography>
                  <Typography sx={{ overflowWrap: "anywhere" }}>
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>
            {readText(animal.remarks) && (
              <Box
                sx={{
                  mt: 1,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: tokens.colors.background.subtle,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                >
                  Remarks
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {readText(animal.remarks)}
                </Typography>
              </Box>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="h6" component="h2" fontWeight={700}>
              {animalName} · Lifecycle history
            </Typography>
            {history.length === 0 ? (
              <Typography color="text.secondary" sx={{ mt: 1.5 }}>
                Lifecycle events are not available for this animal yet.
              </Typography>
            ) : (
              <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                {history.map((event, index) => (
                  <Box
                    key={event.lifecycle_event_id ?? `${event.event_type}-${index}`}
                    sx={{
                      p: 1.5,
                      border: 1,
                      borderColor: "divider",
                      borderRadius: 2,
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      justifyContent="space-between"
                      spacing={0.5}
                    >
                      <Typography fontWeight={700}>
                        {event.event_type ?? "Lifecycle event"}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(readText(event.event_date)) ?? "Date unavailable"}
                      </Typography>
                    </Stack>
                    {readText(event.remarks) && (
                      <Typography variant="body2" sx={{ mt: 0.75 }}>
                        {readText(event.remarks)}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="h6" component="h2" fontWeight={700}>
              Record change history
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1.5 }}>
              Change history is not available for this animal yet.
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="h6" component="h2" fontWeight={700}>
              Animal photos
            </Typography>
            <Box
              sx={{
                minHeight: 110,
                mt: 1.5,
                display: "grid",
                placeItems: "center",
                border: 1,
                borderStyle: "dashed",
                borderColor: "divider",
                borderRadius: 2,
              }}
            >
              <Typography color="text.secondary">
                Photo information is not available for this animal yet.
              </Typography>
            </Box>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="h6" component="h2" fontWeight={700}>
              Continue {animalName}&apos;s care
            </Typography>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ mt: 1.5 }}
            >
              <Button
                variant="outlined"
                onClick={() => navigate(`/farms/${farmId}/health-records`)}
              >
                View health &amp; care
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate(`/farms/${farmId}/feed-inventory`)}
              >
                View feeding records
              </Button>
            </Stack>
          </Paper>

          {(createdAt || updatedAt) && (
            <Typography variant="caption" color="text.secondary">
              {createdAt && `Animal record created ${createdAt}`}
              {createdAt && updatedAt && " · "}
              {updatedAt && `Last updated ${updatedAt}`}
            </Typography>
          )}
        </>
      )}

      <Dialog
        open={editOpen}
        onClose={() => {
          if (!saving) setEditOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit animal details</DialogTitle>
        <Box
          component="form"
          id="animal-record-edit-form"
          onSubmit={(event: FormEvent<HTMLFormElement>) => void saveChanges(event)}
        >
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                required
                label="Name"
                value={editForm.name}
                onChange={(event) =>
                  setEditForm((form) => ({ ...form, name: event.target.value }))
                }
              />
              <TextField
                required
                label="Identifier number"
                value={editForm.identifier_number}
                onChange={(event) =>
                  setEditForm((form) => ({
                    ...form,
                    identifier_number: event.target.value,
                  }))
                }
              />
              <TextField
                required
                type="number"
                label="Species ID"
                value={editForm.species_id}
                onChange={(event) =>
                  setEditForm((form) => ({
                    ...form,
                    species_id: event.target.value,
                  }))
                }
              />
              <TextField
                type="number"
                label="Breed ID"
                value={editForm.breed_id}
                onChange={(event) =>
                  setEditForm((form) => ({
                    ...form,
                    breed_id: event.target.value,
                  }))
                }
              />
              <TextField
                label="Animal group ID"
                value={editForm.animal_group_id}
                onChange={(event) =>
                  setEditForm((form) => ({
                    ...form,
                    animal_group_id: event.target.value,
                  }))
                }
              />
              <TextField
                required
                label="Sex"
                value={editForm.sex}
                onChange={(event) =>
                  setEditForm((form) => ({ ...form, sex: event.target.value }))
                }
              />
              <TextField
                type="date"
                label="Birth date"
                InputLabelProps={{ shrink: true }}
                value={editForm.birth_date}
                onChange={(event) =>
                  setEditForm((form) => ({
                    ...form,
                    birth_date: event.target.value,
                  }))
                }
              />
              <TextField
                label="Remarks"
                multiline
                minRows={2}
                value={editForm.remarks}
                onChange={(event) =>
                  setEditForm((form) => ({
                    ...form,
                    remarks: event.target.value,
                  }))
                }
              />
              {editError && <Alert severity="error">{editError}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setEditOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Stack>
  );
}
