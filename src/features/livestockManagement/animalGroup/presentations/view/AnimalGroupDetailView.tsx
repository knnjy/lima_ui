import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";
import {
  speciesNameForId,
  type SpeciesRecord,
} from "../../../animal/model/entities/Species";
import { supabaseSpeciesRepository } from "../../../animal/model/repositories/supabaseSpeciesRepository";
import type {
  AnimalGroupRecord,
  UpdateAnimalGroupPayload,
} from "../../model/entities/AnimalGroup";
import { supabaseAnimalGroupRepository } from "../../model/repositories/supabaseAnimalGroupRepository";
import { tokens } from "../../../../../shared/theme/tokens";

type LoadStatus = "loading" | "ready" | "error";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value).trim();
  return text || null;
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

export function AnimalGroupDetailView() {
  const { farmId = "", groupId = "" } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<AnimalGroupRecord | null>(null);
  const [speciesOptions, setSpeciesOptions] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [speciesError, setSpeciesError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    group_name: "",
    current_head_count: "",
    status: "",
    remarks: "",
  });

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setError(null);
    void supabaseAnimalGroupRepository
      .getAnimalGroup(groupId)
      .then((response) => {
        if (active) {
          const record = isRecord(response.data) ? response.data : response;
          setGroup(record);
          setStatus("ready");
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "We couldn't load this animal group.",
          );
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [groupId]);

  useEffect(() => {
    let active = true;
    void supabaseSpeciesRepository
      .getSpecies()
      .then((species) => {
        if (active) {
          setSpeciesOptions(species);
          setSpeciesError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setSpeciesError(
            loadError instanceof Error
              ? loadError.message
              : "We couldn't load the species list.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const openEditDialog = () => {
    if (!group) return;
    setEditForm({
      group_name: readText(group.group_name) ?? "",
      current_head_count: readText(group.current_head_count) ?? "0",
      status:
        readText(group.status) ?? readText(group.current_status) ?? "active",
      remarks: readText(group.remarks) ?? "",
    });
    setMutationError(null);
    setEditOpen(true);
  };

  const saveGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!group) return;

    const payload: UpdateAnimalGroupPayload = {
      group_name: editForm.group_name,
      current_head_count: Number(editForm.current_head_count),
      status: editForm.status,
      remarks: editForm.remarks,
    };

    setMutating(true);
    setMutationError(null);
    try {
      await supabaseAnimalGroupRepository.updateAnimalGroup(groupId, payload);
      setGroup((current) => (current ? { ...current, ...payload } : current));
      setEditOpen(false);
    } catch (saveError) {
      setMutationError(
        saveError instanceof Error
          ? saveError.message
          : "We couldn't update this group.",
      );
    } finally {
      setMutating(false);
    }
  };

  const deleteGroup = async () => {
    setMutating(true);
    setMutationError(null);
    try {
      await supabaseAnimalGroupRepository.deleteAnimalGroup(groupId);
      navigate(`/farms/${farmId}/livestock/animal-groups`);
    } catch (deleteError) {
      setMutationError(
        deleteError instanceof Error
          ? deleteError.message
          : "We couldn't delete this group.",
      );
    } finally {
      setMutating(false);
    }
  };

  const speciesName = group ? getGroupSpecies(group, speciesOptions) : "—";
  const groupName = group ? readText(group.group_name) ?? "Animal group" : "";
  const details = group
    ? [
        ["Group name", groupName],
        ["Group ID", readText(group.animal_group_id) ?? groupId],
        ["Species", speciesName],
        [
          "Breed",
          readText(group.breed_name) ??
            readText(group.breed_id) ??
            "Not assigned",
        ],
        ["Group sex", readText(group.sex) ?? "—"],
        [
          "Status",
          readText(group.status) ?? readText(group.current_status) ?? "—",
        ],
        ["Date established", readText(group.date_established) ?? "—"],
        ["Initial head count", readText(group.initial_head_count) ?? "—"],
        ["Current head count", readText(group.current_head_count) ?? "—"],
        ["Remarks", readText(group.remarks) ?? "—"],
      ]
    : [];
  const activityDates = [
    group?.created_at ? `Created ${readText(group.created_at)}` : null,
    group?.updated_at ? `Updated ${readText(group.updated_at)}` : null,
  ].filter((value): value is string => value !== null);

  return (
    <Stack spacing={3}>
      <FarmOverviewBanner />

      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() =>
          navigate(`/farms/${farmId}/livestock/animal-groups`)
        }
        sx={{ alignSelf: "flex-start" }}
      >
        Back to animal groups
      </Button>

      {status === "loading" && (
        <Stack direction="row" spacing={2} alignItems="center" role="status">
          <CircularProgress size={20} />
          <Typography>Loading group details…</Typography>
        </Stack>
      )}

      {status === "error" && (
        <Alert severity="error">
          {error ?? "We couldn't load this animal group."}
        </Alert>
      )}

      {speciesError && status === "ready" && (
        <Alert
          severity="warning"
          sx={{
            bgcolor: "#FFF8EC",
            border: "1px solid #F0DFC2",
            color: "#8D4B08",
            "& .MuiAlert-icon": { color: tokens.colors.accent.orange },
          }}
        >
          {speciesError}
        </Alert>
      )}

      {status === "ready" && group && (
        <>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
            spacing={2}
          >
            <Box>
              <Typography
                variant="h5"
                component="h1"
                fontWeight={700}
                color="primary"
              >
                {groupName} · Group details
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Group {readText(group.animal_group_id) ?? groupId} · {speciesName}
              </Typography>
            </Box>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
            >
              <Button
                variant="outlined"
                startIcon={<EditOutlinedIcon />}
                onClick={openEditDialog}
              >
                Edit
              </Button>
              <Button
                color="error"
                variant="outlined"
                startIcon={<DeleteOutlineIcon />}
                onClick={() => {
                  setMutationError(null);
                  setDeleteOpen(true);
                }}
              >
                Delete
              </Button>
            </Stack>
          </Stack>

          <Paper
            variant="outlined"
            sx={{ borderRadius: 3, overflow: "hidden" }}
          >
            <Table aria-label={`${groupName} group details`}>
              <TableBody>
                {details.map(([label, value]) => (
                  <TableRow key={label}>
                    <TableCell
                      component="th"
                      scope="row"
                      sx={{
                        width: { xs: "42%", sm: "32%" },
                        fontWeight: 600,
                        bgcolor: tokens.colors.background.subtle,
                      }}
                    >
                      {label}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "pre-wrap" }}>
                      {value}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>

          <Paper
            variant="outlined"
            sx={{ borderRadius: 3, overflow: "hidden" }}
          >
            <Box sx={{ px: 2.25, py: 2 }}>
              <Typography variant="h6" component="h2" fontWeight={700}>
                {groupName} · History
              </Typography>
            </Box>
            <Box
              sx={{
                px: 2.25,
                py: 2,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Group event history is not available yet.
              </Typography>
            </Box>
            {activityDates.length > 0 && (
              <Box
                sx={{
                  px: 2.25,
                  py: 1.5,
                  borderTop: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {activityDates.join(" · ")}
                </Typography>
              </Box>
            )}
          </Paper>
        </>
      )}

      <Dialog
        open={editOpen}
        onClose={() => !mutating && setEditOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit group details</DialogTitle>
        <form onSubmit={(event) => void saveGroup(event)}>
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
              {mutationError && (
                <Alert severity="error">{mutationError}</Alert>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditOpen(false)} disabled={mutating}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={mutating}>
              {mutating ? "Saving…" : "Save changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => !mutating && setDeleteOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete animal group?</DialogTitle>
        <DialogContent>
          <Typography>
            Delete {groupName || "this group"}? This action cannot be undone.
          </Typography>
          {mutationError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {mutationError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={mutating}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void deleteGroup()}
            disabled={mutating}
          >
            {mutating ? "Deleting…" : "Delete group"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
