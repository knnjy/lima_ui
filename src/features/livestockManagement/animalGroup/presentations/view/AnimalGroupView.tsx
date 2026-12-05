import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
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
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../../app/layout/useAppLayoutViewModel";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";
import { speciesNameForId, type SpeciesRecord } from "../../../animal/model/entities/Species";
import { supabaseSpeciesRepository } from "../../../animal/model/repositories/supabaseSpeciesRepository";
import type {
  AnimalGroupRecord,
  CreateAnimalGroupPayload,
  UpdateAnimalGroupPayload,
} from "../../model/entities/AnimalGroup";
import { supabaseAnimalGroupRepository } from "../../model/repositories/supabaseAnimalGroupRepository";
import { EmptyAnimalGroupsState } from "../components/EmptyAnimalGroupsState";
import { tokens } from "../../../../../shared/theme/tokens";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

const ANIMAL_GROUPS_PAGE_SIZE = 10;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value).trim();
  return text || null;
}

function getGroupId(group: AnimalGroupRecord, index: number): string {
  return (
    readText(group.animal_group_id) ??
    readText(group.id) ??
    `group-${index}`
  );
}

function getPersistedGroupId(group: AnimalGroupRecord): string | null {
  return readText(group.animal_group_id) ?? readText(group.id);
}

function getGroupName(group: AnimalGroupRecord): string {
  return readText(group.group_name) ?? "Animal group";
}

function getGroupSpecies(
  group: AnimalGroupRecord,
  speciesOptions: SpeciesRecord[],
): string {
  const species = isRecord(group.species) ? group.species : null;
  const speciesId =
    readText(group.species_id) ??
    readText(species?.species_id) ??
    readText(species?.id);

  return (
    readText(group.species_name) ??
    readText(species?.species_name) ??
    readText(species?.name) ??
    speciesNameForId(speciesOptions, speciesId) ??
    readText(group.species) ??
    (speciesId ? `Species ${speciesId}` : "—")
  );
}

export function AnimalGroupView() {
  const appVm = useOutletContext<AppLayoutViewModel>();
  const canDeleteLivestock = appVm.permissions.canDeleteLivestock;
  const { farmId = "" } = useParams();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<AnimalGroupRecord[]>([]);
  const [totalGroups, setTotalGroups] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editingGroup, setEditingGroup] = useState<AnimalGroupRecord | null>(null);
  const [deletingGroup, setDeletingGroup] = useState<AnimalGroupRecord | null>(null);
  const [editForm, setEditForm] = useState({
    group_name: "",
    current_head_count: "",
    status: "",
    remarks: "",
  });
  const [speciesError, setSpeciesError] = useState<string | null>(null);
  const [speciesOptions, setSpeciesOptions] = useState<SpeciesRecord[]>([]);
  const [speciesLoading, setSpeciesLoading] = useState(false);
  const [form, setForm] = useState({
    group_name: "",
    species_id: "",
    sex: "mixed",
    date_established: "",
    initial_head_count: "0",
    current_head_count: "0",
    status: "active",
    remarks: "",
  });

  const load = useCallback(
    async (requestedPage: number) => {
      setStatus("loading");
      try {
        const result = await supabaseAnimalGroupRepository.getMyAnimalGroups(
          farmId,
          requestedPage,
          ANIMAL_GROUPS_PAGE_SIZE,
        );
        setGroups(result.data);
        setTotalGroups(result.meta.total);
        setTotalPages(Math.max(1, result.meta.total_pages));
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    },
    [farmId],
  );

  const createGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    const payload: CreateAnimalGroupPayload = {
      farm_id: farmId,
      species_id: Number(form.species_id),
      breed_id: null,
      group_name: form.group_name,
      sex: form.sex,
      date_established: form.date_established,
      initial_head_count: Number(form.initial_head_count),
      current_head_count: Number(form.current_head_count),
      status: form.status,
      remarks: form.remarks,
    };

    try {
      await supabaseAnimalGroupRepository.createAnimalGroup(payload);
      setAddOpen(false);
      await load(page);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "We couldn't create the group.",
      );
    } finally {
      setSaving(false);
    }
  };

  const openEditDialog = (group: AnimalGroupRecord) => {
    setEditingGroup(group);
    setEditForm({
      group_name: getGroupName(group),
      current_head_count: readText(group.current_head_count) ?? "0",
      status:
        readText(group.status) ?? readText(group.current_status) ?? "active",
      remarks: readText(group.remarks) ?? "",
    });
    setActionError(null);
  };

  const updateGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const groupId = editingGroup ? getPersistedGroupId(editingGroup) : null;
    if (!groupId) {
      setActionError("This group is missing an ID and cannot be edited.");
      return;
    }

    setSaving(true);
    setActionError(null);
    const payload: UpdateAnimalGroupPayload = {
      group_name: editForm.group_name,
      current_head_count: Number(editForm.current_head_count),
      status: editForm.status,
      remarks: editForm.remarks,
    };

    try {
      await supabaseAnimalGroupRepository.updateAnimalGroup(groupId, payload);
      setEditingGroup(null);
      await load(page);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "We couldn't update this group.",
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteGroup = async () => {
    if (!canDeleteLivestock) return;
    const groupId = deletingGroup ? getPersistedGroupId(deletingGroup) : null;
    if (!groupId) {
      setActionError("This group is missing an ID and cannot be deleted.");
      return;
    }

    setSaving(true);
    setActionError(null);
    try {
      await supabaseAnimalGroupRepository.deleteAnimalGroup(groupId);
      setDeletingGroup(null);
      if (groups.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await load(page);
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "We couldn't delete this group.",
      );
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    void load(page);
  }, [load, page]);

  useEffect(() => {
    let active = true;
    setSpeciesLoading(true);
    void supabaseSpeciesRepository
      .getSpecies()
      .then((species) => {
        if (active) {
          setSpeciesOptions(species);
          setSpeciesError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setSpeciesError(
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
  }, []);

  useEffect(() => {
    if (addOpen) {
      setForm({
        group_name: "",
        species_id: "",
        sex: "mixed",
        date_established: "",
        initial_head_count: "0",
        current_head_count: "0",
        status: "active",
        remarks: "",
      });
      setFormError(null);
    }
  }, [addOpen]);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;

    return groups.filter((group, index) => {
      const groupStatus =
        readText(group.status) ?? readText(group.current_status) ?? "";
      return [
        getGroupName(group),
        getGroupId(group, index),
        getGroupSpecies(group, speciesOptions),
        readText(group.sex),
        readText(group.initial_head_count),
        readText(group.current_head_count),
        groupStatus,
      ]
        .filter((value): value is string => value !== null)
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [groups, search, speciesOptions]);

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
      <FarmOverviewBanner
        title="Animal groups"
        titleComponent="h1"
        description={`${totalGroups} registered ${
          totalGroups === 1 ? "group" : "groups"
        } · this farm`}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddOpen(true)}
            sx={{ whiteSpace: "nowrap" }}
          >
            Add group
          </Button>
        }
      />

      {speciesError && !addOpen && (
        <Alert severity="error">{speciesError}</Alert>
      )}
      {actionError && !editingGroup && !deletingGroup && (
        <Alert severity="error">{actionError}</Alert>
      )}

      {status === "loading" && (
        <Stack direction="row" spacing={2} alignItems="center" role="status">
          <CircularProgress size={20} />
          <Typography>Loading animal groups…</Typography>
        </Stack>
      )}

      {status === "error" && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void load(page)}
            >
              Try again
            </Button>
          }
        >
          We couldn't load the animal groups for your account.
        </Alert>
      )}

      {status === "ready" &&
        (groups.length === 0 ? (
          <EmptyAnimalGroupsState onCreateGroup={() => setAddOpen(true)} />
        ) : (
          <Stack spacing={2}>
            <Paper
              variant="outlined"
              sx={{ borderRadius: 3, overflow: "hidden" }}
            >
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
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search groups by name, species or ID"
                  inputProps={{ "aria-label": "Search animal groups" }}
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
                  aria-label="Registered animal groups"
                  sx={{ minWidth: 900 }}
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
                      <TableCell>Group name / ID</TableCell>
                      <TableCell>Species</TableCell>
                      <TableCell>Sex</TableCell>
                      <TableCell>Initial head count</TableCell>
                      <TableCell>Current head count</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredGroups.map((group, index) => {
                      const persistedGroupId = getPersistedGroupId(group);
                      const groupId = persistedGroupId ?? getGroupId(group, index);
                      const groupStatus =
                        readText(group.status) ??
                        readText(group.current_status) ??
                        "—";

                      return (
                        <TableRow
                          key={groupId}
                          hover
                          tabIndex={persistedGroupId ? 0 : undefined}
                          aria-label={`View details for ${getGroupName(group)}`}
                          onClick={() => {
                            if (persistedGroupId) {
                              navigate(
                                `/farms/${farmId}/livestock/animal-groups/${encodeURIComponent(persistedGroupId)}`,
                              );
                            }
                          }}
                          onKeyDown={(event) => {
                            if (
                              event.target === event.currentTarget &&
                              persistedGroupId &&
                              (event.key === "Enter" || event.key === " ")
                            ) {
                              event.preventDefault();
                              navigate(
                                `/farms/${farmId}/livestock/animal-groups/${encodeURIComponent(persistedGroupId)}`,
                              );
                            }
                          }}
                          sx={{
                            cursor: persistedGroupId ? "pointer" : "default",
                            "&:hover": {
                              bgcolor: tokens.colors.background.subtle,
                            },
                            "&:focus-visible": {
                              outline: "2px solid",
                              outlineColor: "primary.main",
                              outlineOffset: -2,
                            },
                          }}
                        >
                          <TableCell>
                            <Typography fontWeight={600}>
                              {getGroupName(group)}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {groupId}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {getGroupSpecies(group, speciesOptions)}
                          </TableCell>
                          <TableCell>{readText(group.sex) ?? "—"}</TableCell>
                          <TableCell>
                            {readText(group.initial_head_count) ?? "—"}
                          </TableCell>
                          <TableCell>
                            {readText(group.current_head_count) ?? "—"}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={groupStatus}
                              sx={{
                                bgcolor:
                                  groupStatus.toLowerCase() === "active"
                                    ? tokens.colors.background.subtle
                                    : "background.default",
                                color:
                                  groupStatus.toLowerCase() === "active"
                                    ? tokens.colors.accent.green
                                    : "text.secondary",
                                border: 0,
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Stack
                              direction="row"
                              justifyContent="flex-end"
                              spacing={0.5}
                            >
                              <Button
                                size="small"
                                startIcon={<EditOutlinedIcon />}
                                disabled={!persistedGroupId || saving}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  openEditDialog(group);
                                }}
                              >
                                Edit
                              </Button>
                              {canDeleteLivestock && (
                                <Button
                                  size="small"
                                  color="error"
                                  startIcon={<DeleteOutlineIcon />}
                                  disabled={!persistedGroupId || saving}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setDeletingGroup(group);
                                    setActionError(null);
                                  }}
                                >
                                  Delete
                                </Button>
                              )}
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {filteredGroups.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                          No animal groups match your search on this page.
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
                  {search.trim()
                    ? `${filteredGroups.length} matching ${
                        filteredGroups.length === 1 ? "group" : "groups"
                      } on this page · ${totalGroups} total`
                    : `Showing ${
                        groups.length === 0
                          ? 0
                          : (page - 1) * ANIMAL_GROUPS_PAGE_SIZE + 1
                      }–${Math.min(
                        page * ANIMAL_GROUPS_PAGE_SIZE,
                        totalGroups,
                      )} of ${totalGroups} groups`}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <IconButton
                    aria-label="Previous page"
                    size="small"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                  >
                    <ArrowBackIcon fontSize="small" />
                  </IconButton>
                  <Typography variant="body2" color="text.secondary">
                    Page {page} of {totalPages}
                  </Typography>
                  <IconButton
                    aria-label="Next page"
                    size="small"
                    disabled={page >= totalPages}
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
        ))}

      <Dialog
        open={Boolean(editingGroup)}
        onClose={() => !saving && setEditingGroup(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit group details</DialogTitle>
        <form onSubmit={(event) => void updateGroup(event)}>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                required
                label="Group name"
                value={editForm.group_name}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    group_name: event.target.value,
                  }))
                }
              />
              <TextField
                required
                type="number"
                inputProps={{ min: 0, step: 1 }}
                label="Current head count"
                value={editForm.current_head_count}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    current_head_count: event.target.value,
                  }))
                }
              />
              <TextField
                required
                label="Status"
                value={editForm.status}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    status: event.target.value,
                  }))
                }
              />
              <TextField
                label="Remarks"
                multiline
                minRows={2}
                value={editForm.remarks}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    remarks: event.target.value,
                  }))
                }
              />
              {actionError && <Alert severity="error">{actionError}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setEditingGroup(null)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(deletingGroup)}
        onClose={() => !saving && setDeletingGroup(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete animal group?</DialogTitle>
        <DialogContent>
          <Typography>
            Delete{" "}
            {deletingGroup ? getGroupName(deletingGroup) : "this group"}? This
            action cannot be undone.
          </Typography>
          {actionError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {actionError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeletingGroup(null)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void deleteGroup()}
            disabled={saving}
          >
            {saving ? "Deleting…" : "Delete group"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={addOpen}
        onClose={() => !saving && setAddOpen(false)}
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
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
            <Box>
              <Typography variant="h6" component="h2" fontWeight={700}>
                Add an animal group
              </Typography>
              <Typography variant="caption" color="text.secondary">
                * Required fields
              </Typography>
            </Box>
            <IconButton
              aria-label="Close add animal group"
              onClick={() => setAddOpen(false)}
              disabled={saving}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <form onSubmit={(event) => void createGroup(event)}>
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
                label="Group name"
                value={form.group_name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    group_name: event.target.value,
                  }))
                }
              />
              <TextField
                required
                fullWidth
                select
                SelectProps={{ native: true }}
                label="Species"
                InputLabelProps={{ shrink: true }}
                value={form.species_id}
                disabled={speciesLoading || speciesOptions.length === 0}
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
              <TextField
                required
                fullWidth
                select
                SelectProps={{ native: true }}
                label="Sex"
                value={form.sex}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sex: event.target.value,
                  }))
                }
              >
                <option value="mixed">Mixed</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </TextField>
              <TextField
                required
                fullWidth
                type="date"
                label="Date established"
                InputLabelProps={{ shrink: true }}
                value={form.date_established}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    date_established: event.target.value,
                  }))
                }
              />
              <TextField
                required
                fullWidth
                type="number"
                inputProps={{ min: 0, step: 1 }}
                label="Initial head count"
                value={form.initial_head_count}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    initial_head_count: event.target.value,
                  }))
                }
              />
              <TextField
                required
                fullWidth
                type="number"
                inputProps={{ min: 0, step: 1 }}
                label="Current head count"
                value={form.current_head_count}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    current_head_count: event.target.value,
                  }))
                }
              />
              <TextField
                required
                fullWidth
                label="Status"
                value={form.status}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    status: event.target.value,
                  }))
                }
                sx={{ gridColumn: "1 / -1" }}
              />
              <TextField
                label="Remarks"
                fullWidth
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
              {speciesError && (
                <Alert severity="error" sx={{ gridColumn: "1 / -1" }}>
                  {speciesError}
                </Alert>
              )}
              {formError && (
                <Alert severity="error" sx={{ gridColumn: "1 / -1" }}>
                  {formError}
                </Alert>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1.5 }}>
            <Button
              variant="outlined"
              onClick={() => setAddOpen(false)}
              disabled={saving}
              sx={{ flex: 1, minHeight: 40 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{ flex: 1, minHeight: 40 }}
            >
              {saving ? "Saving…" : "Save animal group"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Stack>
  );
}
