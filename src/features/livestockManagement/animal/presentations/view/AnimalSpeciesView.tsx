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
} from "react";
import {
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../../app/layout/useAppLayoutViewModel";
import { tokens } from "../../../../../shared/theme/tokens";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";
import { AnimalFormDialog } from "../components/AnimalFormDialog";
import type { AnimalRecord } from "../../model/entities/Animal";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";
import { speciesNameForId, type SpeciesRecord } from "../../model/entities/Species";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

type LoadStatus = "loading" | "ready" | "error";
type DialogMode = "details" | "edit" | "delete";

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

function getAnimalTag(animal: AnimalRecord) {
  const tag = readAnimalField(animal, ["identifier_number", "tag"]);
  if (!tag) return "—";
  return tag.startsWith("#") ? tag : `#${tag}`;
}

export function AnimalSpeciesView() {
  const appVm = useOutletContext<AppLayoutViewModel>();
  const canDeleteLivestock = appVm.permissions.canDeleteLivestock;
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
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const species = await supabaseSpeciesRepository.getSpecies();
      const response = await supabaseAnimalRepository.getAllMyAnimalsBySpecies(farmId, speciesId, 10);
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
    setMutationError(null);
    setDialogMode("edit");
  };

  const openDelete = (animal: AnimalRecord) => {
    if (!canDeleteLivestock) return;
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

  const deleteAnimal = async () => {
    if (!canDeleteLivestock) return;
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
    <Stack
      spacing={3}
      useFlexGap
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
              sx={{
                p: 2,
                borderBottom: 1,
                borderColor: "primary.dark",
                bgcolor: "primary.main",
              }}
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
                sx={{
                  width: { xs: "100%", sm: 360 },
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "background.paper",
                    "&:hover, &.Mui-focused": {
                      bgcolor: "background.paper",
                    },
                  },
                }}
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
                    <TableCell>Animal / tag</TableCell>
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
                        <TableCell>
                          <Stack spacing={0.25}>
                            <Typography
                              component="span"
                              sx={{ fontSize: 13, fontWeight: 600 }}
                            >
                              {name}
                            </Typography>
                            <Typography
                              component="span"
                              variant="caption"
                              color="text.secondary"
                            >
                              {getAnimalTag(animal)}
                            </Typography>
                          </Stack>
                        </TableCell>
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
                          {canDeleteLivestock && (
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
                          )}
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

        </Stack>
      )}

      <Dialog
        open={selectedAnimal !== null && dialogMode !== "edit"}
        onClose={closeDialog}
        fullWidth
        maxWidth="md"
      >
        {selectedAnimal && (
          <>
            <DialogTitle>
              {dialogMode === "delete"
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
      <AnimalFormDialog
        open={addOpen || (dialogMode === "edit" && selectedAnimal !== null)}
        farmId={farmId}
        mode={dialogMode === "edit" ? "update" : "add"}
        animal={dialogMode === "edit" ? selectedAnimal ?? undefined : undefined}
        animalId={dialogMode === "edit" ? selectedAnimalId ?? undefined : undefined}
        onClose={() => {
          if (dialogMode === "edit") {
            setDialogMode("details");
            setMutationError(null);
          } else {
            setAddOpen(false);
          }
        }}
        onSaved={async () => {
          if (dialogMode === "edit") {
            setSelectedAnimal(null);
            setDialogMode("details");
          }
          await load();
        }}
      />
    </Stack>
  );
}
