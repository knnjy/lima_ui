import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  DeleteOutline as DeleteOutlineIcon,
  EditOutlined as EditOutlinedIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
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
  InputAdornment,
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
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { tokens } from "../../../../../shared/theme/tokens";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";
import { CreateAnimalDialog } from "../components/CreateAnimalDialog";
import {
  type AnimalRecord,
  type UpdateAnimalPayload,
} from "../../model/entities/Animal";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";
import { speciesNameForId, type SpeciesRecord } from "../../model/entities/Species";
import { ApiError } from "../../../../../app/providers/clients/api_client";

type LoadStatus = "loading" | "ready" | "error";
type DialogMode = "details" | "edit" | "delete";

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

function readText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getSpeciesKey(animal: AnimalRecord): string | null {
  const species = animal.species;
  const speciesRecord = isRecord(species) ? species : null;

  return (
    readText(animal.species_id) ??
    readText(animal.species_name) ??
    readText(species) ??
    readText(speciesRecord?.species_id) ??
    readText(speciesRecord?.id) ??
    readText(speciesRecord?.species_name) ??
    readText(speciesRecord?.name)
  );
}

function formatFieldLabel(key: string) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatFieldValue(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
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
        readText(value.description);
      if (nestedText) return nestedText;
    }
  }
  return null;
}

function getAnimalId(animal: AnimalRecord) {
  return readText(animal.animal_id) ?? readText(animal.id);
}

function toEditForm(animal: AnimalRecord): AnimalEditForm {
  return {
    species_id: readText(animal.species_id) ?? "",
    breed_id: readText(animal.breed_id) ?? "",
    animal_group_id: readText(animal.animal_group_id) ?? "",
    identifier_number: readText(animal.identifier_number) ?? "",
    name: readText(animal.name) ?? "",
    sex: readText(animal.sex) ?? "",
    birth_date: readText(animal.birth_date) ?? "",
    remarks: readText(animal.remarks) ?? "",
  };
}

export function AnimalSpeciesView() {
  const { farmId = "", speciesId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [animals, setAnimals] = useState<AnimalRecord[]>([]);
  const [speciesList, setSpeciesList] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalRecord | null>(
    null,
  );
  const [dialogMode, setDialogMode] = useState<DialogMode>("details");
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
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const species = await supabaseSpeciesRepository.getSpecies();
      let response: AnimalRecord[];
      try {
        response = await supabaseAnimalRepository.getAllMyAnimals(farmId, 10);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 405) throw error;
        response = await supabaseAnimalRepository.getAllMyAnimalsBySpecies(farmId, speciesId, 10);
      }
      setAnimals(response);
      setSpeciesList(species);
      setPage(0);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [farmId, speciesId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setSelectedAnimal(null);
    setDialogMode("details");
  }, [speciesId]);

  const speciesName =
    speciesNameForId(speciesList, speciesId) ??
    searchParams.get("name") ??
    `Species ${speciesId}`;
  const speciesAnimals = animals;
  const filteredAnimals = useMemo(() => {
    const query = search.trim().toLowerCase();
    return speciesAnimals.filter((animal) => {
      if (!query) return true;
      return [
        readAnimalField(animal, ["name"]),
        readAnimalField(animal, ["identifier_number", "tag"]),
        readAnimalField(animal, ["breed_name", "breed"]),
      ]
        .filter((value): value is string => value !== null)
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [search, speciesAnimals]);
  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(filteredAnimals.length / pageSize));
  const pageAnimals = filteredAnimals.slice(
    page * pageSize,
    (page + 1) * pageSize,
  );
  const selectedAnimalId = selectedAnimal ? getAnimalId(selectedAnimal) : null;

  const openDetails = (animal: AnimalRecord) => {
    const animalId = getAnimalId(animal);
    if (animalId) {
      navigate(
        `/farms/${farmId}/livestock/animals/${encodeURIComponent(speciesId)}/${encodeURIComponent(animalId)}?name=${encodeURIComponent(speciesName)}`,
      );
      return;
    }

    setSelectedAnimal(animal);
    setDialogMode("details");
    setMutationError(null);
  };

  const openEdit = (animal: AnimalRecord) => {
    setSelectedAnimal(animal);
    setEditForm({
      ...toEditForm(animal),
      species_id: readText(animal.species_id) ?? speciesId,
    });
    setMutationError(null);
    setDialogMode("edit");
  };

  const openDelete = (animal: AnimalRecord) => {
    setSelectedAnimal(animal);
    setMutationError(null);
    setDialogMode("delete");
  };

  const closeDialog = () => {
    if (mutating) return;
    setSelectedAnimal(null);
    setDialogMode("details");
    setMutationError(null);
  };

  const updateAnimal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedAnimalId) {
      setMutationError("This animal is missing an ID and cannot be updated.");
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

    setMutating(true);
    setMutationError(null);
    try {
      await supabaseAnimalRepository.updateAnimal(selectedAnimalId, payload);
      setSelectedAnimal((current) =>
        current ? { ...current, ...payload } : current,
      );
      setDialogMode("details");
      await load();
    } catch (error) {
      setMutationError(
        error instanceof Error ? error.message : "We couldn't update this animal.",
      );
    } finally {
      setMutating(false);
    }
  };

  const deleteAnimal = async () => {
    if (!selectedAnimalId) {
      setMutationError("This animal is missing an ID and cannot be deleted.");
      return;
    }

    setMutating(true);
    setMutationError(null);
    try {
      await supabaseAnimalRepository.deleteAnimal(selectedAnimalId);
      setSelectedAnimal(null);
      setDialogMode("details");
      await load();
    } catch (error) {
      setMutationError(
        error instanceof Error ? error.message : "We couldn't delete this animal.",
      );
    } finally {
      setMutating(false);
    }
  };

  return (
    <Stack spacing={3}>
      <FarmOverviewBanner />

      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(`/farms/${farmId}/livestock`)}
        variant="text"
        color="inherit"
        sx={{ alignSelf: "flex-start", px: 0 }}
      >
        All animal types
      </Button>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography variant="h4" component="h1" fontWeight={700} color="primary">
            {speciesName}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {speciesAnimals.length} registered{" "}
            {speciesName.toLowerCase()} · this farm
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddOpen(true)}
          sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
        >
          Add another animal
        </Button>
      </Stack>

      {status === "loading" && (
        <Stack direction="row" spacing={2} alignItems="center" role="status">
          <CircularProgress size={20} />
          <Typography>Loading animal details…</Typography>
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
          We couldn't load the animal details.
        </Alert>
      )}

      {status === "ready" && (
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ overflow: "hidden", borderRadius: 3 }}>
            <Stack
              direction="row"
              sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}
            >
              <TextField
                size="small"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(0);
                }}
                placeholder={`Search ${speciesName.toLowerCase()} by name or tag`}
                inputProps={{ "aria-label": "Search animals by name or tag" }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: { xs: "100%", sm: 360 } }}
              />
            </Stack>

            <TableContainer>
              <Table
                aria-label={`${speciesName} animals`}
                sx={{ minWidth: 760 }}
              >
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
                    <TableCell>Animal name</TableCell>
                    <TableCell>Species</TableCell>
                    <TableCell>Sex</TableCell>
                    <TableCell>Birth date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageAnimals.map((animal, index) => {
                    const displayIndex = page * pageSize + index + 1;
                    const name =
                      readAnimalField(animal, ["name"]) ??
                      `Animal ${displayIndex}`;

                    return (
                      <TableRow
                        key={String(
                          animal.animal_id ?? animal.id ?? displayIndex,
                        )}
                        hover
                        tabIndex={0}
                        aria-label={`View details for ${name}`}
                        onClick={() => openDetails(animal)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            openDetails(animal);
                          }
                        }}
                        sx={{
                          cursor: "pointer",
                          "&:hover": {
                            bgcolor: tokens.colors.background.subtle,
                          },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 600 }}>{name}</TableCell>
                        <TableCell>{speciesName}</TableCell>
                        <TableCell>{readText(animal.sex) ?? "—"}</TableCell>
                        <TableCell>
                          {readText(animal.birth_date) ?? "—"}
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            startIcon={<EditOutlinedIcon />}
                            onClick={(event) => {
                              event.stopPropagation();
                              openEdit(animal);
                            }}
                            disabled={!getAnimalId(animal)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<DeleteOutlineIcon />}
                            onClick={(event) => {
                              event.stopPropagation();
                              openDelete(animal);
                            }}
                            disabled={!getAnimalId(animal)}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {pageAnimals.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                        {speciesAnimals.length === 0
                          ? `No animals were found for ${speciesName.toLowerCase()}.`
                          : "No animals match your search."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                px: 2,
                py: 1,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Showing{" "}
                {filteredAnimals.length === 0 ? 0 : page * pageSize + 1}–
                {Math.min((page + 1) * pageSize, filteredAnimals.length)} of{" "}
                {filteredAnimals.length} {speciesName.toLowerCase()}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <IconButton
                  aria-label="Previous page"
                  size="small"
                  disabled={page === 0}
                  onClick={() => setPage((current) => current - 1)}
                >
                  <ArrowBackIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  Page {page + 1} of {pageCount}
                </Typography>
                <IconButton
                  aria-label="Next page"
                  size="small"
                  disabled={page + 1 >= pageCount}
                  onClick={() => setPage((current) => current + 1)}
                >
                  <ArrowBackIcon
                    fontSize="small"
                    sx={{ transform: "rotate(180deg)" }}
                  />
                </IconButton>
              </Stack>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="h6" component="h2" fontWeight={600}>
              General tasks · {speciesName.toLowerCase()}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1.5 }}>
              Task information for this species is not available here yet.
            </Typography>
          </Paper>
        </Stack>
      )}

      <Dialog
        open={selectedAnimal !== null}
        onClose={closeDialog}
        fullWidth
        maxWidth="md"
      >
        {selectedAnimal && (
          <>
            <DialogTitle>
              {dialogMode === "edit"
                ? "Edit animal details"
                : dialogMode === "delete"
                  ? "Delete animal?"
                  : readText(selectedAnimal.name) ??
                    readText(selectedAnimal.identifier_number) ??
                    "Animal details"}
            </DialogTitle>
            <DialogContent dividers>
              {dialogMode === "details" && (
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
                  {Object.entries(selectedAnimal)
                    .map(([key, value]) => ({
                      key,
                      value:
                        key === "species_id" || key === "species"
                          ? speciesNameForId(
                              speciesList,
                              key === "species_id" ? value : getSpeciesKey(selectedAnimal),
                            ) ??
                            (key === "species" && isRecord(value)
                              ? readText(value.species_name) ?? readText(value.name)
                              : null) ??
                            formatFieldValue(value)
                          : formatFieldValue(value),
                    }))
                    .filter(
                      (field): field is { key: string; value: string } =>
                        field.value !== null,
                    )
                    .map((field) => (
                      <Box key={field.key} sx={{ minWidth: 0 }}>
                        <Typography variant="caption" color="text.secondary">
                          {formatFieldLabel(field.key)}
                        </Typography>
                        <Typography sx={{ overflowWrap: "anywhere" }}>
                          {field.value}
                        </Typography>
                      </Box>
                    ))}
                </Box>
              )}

              {dialogMode === "edit" && (
                <Stack
                  id="edit-animal-form"
                  component="form"
                  spacing={2}
                  onSubmit={(event: FormEvent<HTMLFormElement>) =>
                    void updateAnimal(event)
                  }
                >
                  <TextField
                    required
                    label="Name"
                    value={editForm.name}
                    onChange={(event) =>
                      setEditForm((form) => ({
                        ...form,
                        name: event.target.value,
                      }))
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
                      setEditForm((form) => ({
                        ...form,
                        sex: event.target.value,
                      }))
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
                </Stack>
              )}

              {dialogMode === "delete" && (
                <Typography>
                  Delete{" "}
                  {readText(selectedAnimal.name) ??
                    readText(selectedAnimal.identifier_number) ??
                    "this animal"}
                  ? This action cannot be undone.
                </Typography>
              )}

              {!selectedAnimalId && dialogMode === "details" && (
                <Alert
                  severity="warning"
                  sx={{
                    mt: 2,
                    bgcolor: "#FFF8EC",
                    border: "1px solid #F0DFC2",
                    color: tokens.colors.accent.orange,
                    "& .MuiAlert-icon": {
                      color: tokens.colors.accent.orange,
                    },
                  }}
                >
                  This record has no animal ID, so it cannot be edited or deleted.
                </Alert>
              )}

              {mutationError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {mutationError}
                </Alert>
              )}
            </DialogContent>
            <DialogActions>
              {dialogMode === "details" && (
                <Button onClick={closeDialog} disabled={mutating}>
                  Close
                </Button>
              )}

              {dialogMode === "edit" && (
                <>
                  <Button
                    onClick={closeDialog}
                    disabled={mutating}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    form="edit-animal-form"
                    variant="contained"
                    disabled={mutating}
                  >
                    {mutating ? "Saving…" : "Save changes"}
                  </Button>
                </>
              )}

              {dialogMode === "delete" && (
                <>
                  <Button
                    onClick={() => {
                      setDialogMode("details");
                      setMutationError(null);
                    }}
                    disabled={mutating}
                  >
                    Cancel
                  </Button>
                  <Button
                    color="error"
                    variant="contained"
                    onClick={() => void deleteAnimal()}
                    disabled={mutating}
                  >
                    {mutating ? "Deleting…" : "Delete animal"}
                  </Button>
                </>
              )}

            </DialogActions>
          </>
        )}
      </Dialog>
      <CreateAnimalDialog
        open={addOpen}
        farmId={farmId}
        onClose={() => setAddOpen(false)}
        onCreated={load}
      />
    </Stack>
  );
}
