import {
  Add as AddIcon,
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
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ApiError } from "../../../../../app/providers/clients/api_client";
import { tokens } from "../../../../../shared/theme/tokens";
import {
  type AnimalLifecycleEvent,
  type AnimalRecord,
  type AnimalVaccinationRecord,
  type CreateAnimalLifecycleEventPayload,
  mergeVaccinationRecords,
} from "../../model/entities/Animal";
import {
  speciesNameForId,
  type SpeciesRecord,
} from "../../model/entities/Species";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";
import { vaccinationScheduleRepositoriesImpl } from "../../../../health/model/repositories/vaccinationScheduleRepositoriesImpl";
import { AnimalFormDialog } from "../components/AnimalFormDialog";
import { WeightHistoryCard } from "../../../presentations/components/WeightHistoryCard";
import { VaccinationHistoryCard } from "../../../presentations/components/VaccinationHistoryCard";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

type LoadStatus = "loading" | "ready" | "error" | "notFound";

interface LifecycleEventForm {
  event_type: string;
  event_date: string;
  remarks: string;
}

const lifecycleEventTypes = [
  "initial",
  "born",
  "purchased",
  "sold",
  "died",
  "harvested",
  "culled",
  "lost",
  "correction_increase",
  "correction_decrease",
] as const;

type LifecycleEventType = (typeof lifecycleEventTypes)[number];

const lifecycleEventColors: Record<string, { background: string; foreground: string }> = {
  initial: { background: "#EAF1E4", foreground: "#2E663A" },
  born: { background: "#E1F3EC", foreground: "#146C43" },
  purchased: { background: "#E8F1FB", foreground: "#215EA8" },
  sold: { background: "#EFE9FA", foreground: "#6241A6" },
  died: { background: "#FCE8E6", foreground: "#B3261E" },
  harvested: { background: "#FFF0E1", foreground: "#A84A0A" },
  culled: { background: "#F8E2E2", foreground: "#8E2323" },
  lost: { background: "#FFF4D6", foreground: "#835900" },
  correction_increase: { background: "#E2F4F2", foreground: "#126E66" },
  correction_decrease: { background: "#E8EDF4", foreground: "#40566F" },
};

function getLifecycleEventColors(eventType?: string) {
  return lifecycleEventColors[eventType ?? ""] ?? {
    background: tokens.colors.background.subtle,
    foreground: tokens.colors.text.secondary,
  };
}

function formatLifecycleEventType(eventType?: string) {
  return eventType?.replace(/_/g, " ") ?? "Lifecycle event";
}

function isLifecycleEventType(value: string): value is LifecycleEventType {
  return lifecycleEventTypes.some((eventType) => eventType === value);
}

function createInitialLifecycleEventForm(): LifecycleEventForm {
  const today = new Date();
  const eventDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  return {
    event_type: "",
    event_date: eventDate,
    remarks: "",
  };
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
  const [vaccinations, setVaccinations] = useState<AnimalVaccinationRecord[]>([]);
  const [vaccinationLoading, setVaccinationLoading] = useState(true);
  const [vaccinationError, setVaccinationError] = useState<string | null>(null);
  const [species, setSpecies] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [addEventOpen, setAddEventOpen] = useState(false);
  const [eventForm, setEventForm] = useState(createInitialLifecycleEventForm);
  const [eventFormError, setEventFormError] = useState<string | null>(null);
  const [eventSaving, setEventSaving] = useState(false);
  const [unavailableEventTypes, setUnavailableEventTypes] = useState<string[]>([]);

  const load = useCallback(async () => {
    setStatus("loading");
    setLoadError(null);
    setVaccinationLoading(true);
    setVaccinationError(null);
    try {
      const response = await supabaseAnimalRepository.getAnimalById(animalId);
      if (!response.data || getAnimalId(response.data) !== animalId) {
        setAnimal(null);
        setHistory([]);
        setVaccinations([]);
        setVaccinationError(null);
        setVaccinationLoading(false);
        setStatus("notFound");
        return;
      }

      setAnimal(response.data);
      setHistory(response.history ?? []);
      setVaccinations(response.vaccinations ?? []);
      setStatus("ready");
      if (farmId) {
        void vaccinationScheduleRepositoriesImpl
          .listAllRecords(farmId)
          .then((records) => {
            setVaccinations((current) =>
              mergeVaccinationRecords(
                current,
                records.filter(
                  (record) => record.animal_id === animalId,
                ),
              ),
            );
          })
          .catch((vaccinationLoadError: unknown) => {
            setVaccinationError(
              vaccinationLoadError instanceof Error
                ? vaccinationLoadError.message
                : "We couldn't load vaccination records.",
            );
          })
          .finally(() => setVaccinationLoading(false));
      } else {
        setVaccinationError("A farm must be selected to load vaccination records.");
        setVaccinationLoading(false);
      }
      try {
        setSpecies(await supabaseSpeciesRepository.getSpecies());
      } catch {
        setSpecies([]);
      }
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "We couldn't load this animal record.",
      );
      setStatus("error");
      setVaccinationLoading(false);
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
    setEditOpen(true);
  };

  const recordedEventTypes = new Set(
    [
      ...history
        .map((event) => event.event_type)
        .filter((type): type is string => Boolean(type)),
      ...unavailableEventTypes,
    ],
  );
  const hasDiedEvent = recordedEventTypes.has("died");
  const hasAvailableEventType = lifecycleEventTypes.some(
    (eventType) => !recordedEventTypes.has(eventType),
  );

  const addLifecycleEvent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (hasDiedEvent) {
      setEventFormError("No lifecycle events can be added after a died event.");
      return;
    }
    if (
      !isLifecycleEventType(eventForm.event_type) ||
      recordedEventTypes.has(eventForm.event_type)
    ) {
      setEventFormError("Choose an event type that has not already been recorded.");
      return;
    }

    const payload: CreateAnimalLifecycleEventPayload = {
      event_type: eventForm.event_type,
      event_date: eventForm.event_date,
      remarks: eventForm.remarks.trim(),
    };

    setEventSaving(true);
    setEventFormError(null);
    try {
      await supabaseAnimalRepository.createAnimalLifecycleEvent(
        animalId,
        payload,
      );
      setEventForm(createInitialLifecycleEventForm());
      setAddEventOpen(false);
      await load();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setUnavailableEventTypes((current) =>
          current.includes(eventForm.event_type)
            ? current
            : [...current, eventForm.event_type],
        );
        setEventFormError(error.message);
        await load();
        return;
      }

      setEventFormError(
        error instanceof Error
          ? error.message
          : "We couldn't add this lifecycle event.",
      );
    } finally {
      setEventSaving(false);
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
    <Box
      sx={{
        mx: { xs: -2, md: -4 },
        mt: { xs: -2, md: -4 },
        minHeight: "100%",
        backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.78), rgba(247, 248, 242, 0.88)), url(${dashboardContentBackground})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
      <Stack
        spacing={2}
        sx={{
          width: "100%",
          maxWidth: { xs: "100%", md: 1244 },
          mx: "auto",
          px: { xs: 2, md: 4 },
          pt: { xs: 2, md: 4 },
          pb: 2,
        }}
      >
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

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderRadius: 3,
              overflow: "hidden",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                mx: { xs: -2, sm: -2.5 },
                mt: { xs: -2, sm: -2.5 },
                mb: 2,
                px: { xs: 2, sm: 2.5 },
                py: 1.5,
                bgcolor: "primary.main",
                color: "common.white",
              }}
            >
              <Typography variant="h6" component="h2" fontWeight={700}>
                Animal Details
              </Typography>
              {currentStatus && (
                <Chip
                  size="small"
                  label={currentStatus}
                  sx={{
                    bgcolor: "common.white",
                    color: "primary.main",
                    border: 0,
                    fontWeight: 600,
                  }}
                />
              )}
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Identity &amp; registration
            </Typography>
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

          <Paper
            variant="outlined"
            sx={{ p: 2.5, borderRadius: 3, overflow: "hidden" }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={1.5}
              sx={{
                mx: -2.5,
                mt: -2.5,
                mb: 2.5,
                px: 2.5,
                py: 1.5,
                bgcolor: "primary.main",
                color: "common.white",
              }}
            >
              <Typography
                variant="h6"
                component="h2"
                fontWeight={700}
                color="common.white"
              >
                {animalName} · Lifecycle history
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                disabled={hasDiedEvent || !hasAvailableEventType}
                onClick={() => {
                  setEventForm(createInitialLifecycleEventForm());
                  setEventFormError(null);
                  setAddEventOpen(true);
                }}
                sx={{
                  color: "common.white",
                  borderColor: "rgba(255,255,255,0.65)",
                  "&:hover": {
                    borderColor: "common.white",
                    bgcolor: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                Add event
              </Button>
            </Stack>
            {hasDiedEvent && (
              <Alert severity="warning" sx={{ mt: 1.5 }}>
                This animal has a died event. No further lifecycle events can be added.
              </Alert>
            )}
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
                      <Chip
                        size="small"
                        label={formatLifecycleEventType(event.event_type)}
                        sx={{
                          alignSelf: "flex-start",
                          bgcolor: getLifecycleEventColors(event.event_type).background,
                          color: getLifecycleEventColors(event.event_type).foreground,
                          fontWeight: 700,
                          textTransform: "capitalize",
                        }}
                      />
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
          
          <WeightHistoryCard
            target={{ animal_id: animalId }}
            targetName={animalName}
          />

          <VaccinationHistoryCard
            subjectName={animalName}
            subjectType="animal"
            records={vaccinations}
            loading={vaccinationLoading}
            error={vaccinationError}
          />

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
        open={addEventOpen}
        onClose={() => !eventSaving && setAddEventOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add lifecycle event</DialogTitle>
        <Box component="form" onSubmit={addLifecycleEvent}>
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                required
                select
                label="Event type"
                InputLabelProps={{ shrink: true }}
                value={eventForm.event_type}
                SelectProps={{ native: true }}
                onChange={(event) => {
                  setEventForm((current) => ({
                    ...current,
                    event_type: event.target.value,
                  }));
                  setEventFormError(null);
                }}
              >
                <option value="" disabled>
                  Choose event type
                </option>
                {lifecycleEventTypes.map((eventType) => (
                  <option
                    key={eventType}
                    value={eventType}
                    disabled={recordedEventTypes.has(eventType)}
                  >
                    {eventType.replace(/_/g, " ")}
                  </option>
                ))}
              </TextField>
              <TextField
                required
                type="date"
                label="Event date"
                InputLabelProps={{ shrink: true }}
                value={eventForm.event_date}
                onChange={(event) =>
                  setEventForm((current) => ({
                    ...current,
                    event_date: event.target.value,
                  }))
                }
              />
              <TextField
                label="Remarks (optional)"
                multiline
                minRows={2}
                value={eventForm.remarks}
                onChange={(event) =>
                  setEventForm((current) => ({
                    ...current,
                    remarks: event.target.value,
                  }))
                }
              />
              {eventFormError && <Alert severity="error">{eventFormError}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setAddEventOpen(false)}
              disabled={eventSaving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={eventSaving}>
              {eventSaving ? "Adding…" : "Add event"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <AnimalFormDialog
        open={editOpen}
        farmId={farmId}
        mode="update"
        animal={animal ?? undefined}
        animalId={animal ? getAnimalId(animal) ?? undefined : undefined}
        onClose={() => setEditOpen(false)}
        onSaved={load}
      />
      </Stack>
    </Box>
  );
}
