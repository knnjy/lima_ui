import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PetsOutlinedIcon from "@mui/icons-material/PetsOutlined";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../../app/layout/useAppLayoutViewModel";
import type { AnimalVaccinationRecord } from "../../../animal/model/entities/Animal";
import {
  speciesNameForId,
  type SpeciesRecord,
} from "../../../animal/model/entities/Species";
import { supabaseSpeciesRepository } from "../../../animal/model/repositories/supabaseSpeciesRepository";
import type {
  AnimalGroupLifecycleEvent,
  AnimalGroupRecord,
  UpdateAnimalGroupPayload,
} from "../../model/entities/AnimalGroup";
import { supabaseAnimalGroupRepository } from "../../model/repositories/supabaseAnimalGroupRepository";
import { tokens } from "../../../../../shared/theme/tokens";
import { WeightHistoryCard } from "../../../presentations/components/WeightHistoryCard";
import { VaccinationHistoryCard } from "../../../presentations/components/VaccinationHistoryCard";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

type LoadStatus = "loading" | "ready" | "error";

const lifecycleEventColors: Record<
  string,
  { background: string; foreground: string }
> = {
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value).trim();
  return text || null;
}

function formatHistoryDate(value: unknown): string {
  const text = readText(value);
  if (!text) return "Date unavailable";
  const date = new Date(`${text.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return text;
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatSignedChange(value: unknown): string | null {
  const text = readText(value);
  if (!text) return null;
  const number = Number(text);
  if (!Number.isFinite(number)) return text;
  return number > 0 ? `+${number}` : String(number);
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

function getLifecycleEventColors(eventType?: string) {
  return lifecycleEventColors[eventType ?? ""] ?? {
    background: tokens.colors.background.subtle,
    foreground: tokens.colors.text.secondary,
  };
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
  const appVm = useOutletContext<AppLayoutViewModel>();
  const canDeleteLivestock = appVm.permissions.canDeleteLivestock;
  const { farmId = "", groupId = "" } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<AnimalGroupRecord | null>(null);
  const [history, setHistory] = useState<AnimalGroupLifecycleEvent[]>([]);
  const [vaccinations, setVaccinations] = useState<
    AnimalVaccinationRecord[]
  >([]);
  const [historyTotal, setHistoryTotal] = useState(0);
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
          setGroup(response.data);
          setHistory(response.history ?? []);
          setVaccinations(response.vaccinations ?? []);
          setHistoryTotal(response.history_total ?? response.history?.length ?? 0);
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
      try {
        const response = await supabaseAnimalGroupRepository.getAnimalGroup(
          groupId,
        );
        setGroup(response.data);
        setHistory(response.history ?? []);
        setVaccinations(response.vaccinations ?? []);
        setHistoryTotal(
          response.history_total ?? response.history?.length ?? 0,
        );
        setError(null);
      } catch (refreshError) {
        setError(
          `The group was updated, but its latest history could not be loaded. ${
            refreshError instanceof Error
              ? refreshError.message
              : "Refresh the page to see the latest history."
          }`,
        );
      }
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
    if (!canDeleteLivestock) return;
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
  const currentHeadCount = group ? readText(group.current_head_count) : null;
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
          "Date established",
          readText(group.date_established)
            ? formatHistoryDate(group.date_established)
            : "—",
        ],
        ["Initial head count", readText(group.initial_head_count) ?? "—"],
        ["Current head count", currentHeadCount ?? "—"],
      ]
    : [];
  const currentStatus = group
    ? readText(group.status) ?? readText(group.current_status)
    : null;
  const activityDates = [
    group?.created_at
      ? `Group record created ${formatDateTime(group.created_at)}`
      : null,
    group?.updated_at
      ? `Last updated ${formatDateTime(group.updated_at)}`
      : null,
  ].filter((value): value is string => value !== null);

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
        onClick={() =>
          navigate(`/farms/${farmId}/livestock/animal-groups`)
        }
        variant="text"
        color="inherit"
        sx={{ alignSelf: "flex-start", px: 0 }}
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
      {status === "ready" && error && (
        <Alert severity="warning">{error}</Alert>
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
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ fontWeight: 700, letterSpacing: "0.08em" }}
          >
            Animal groups &amp; registry / group record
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
                fontWeight={700}
                color="primary"
              >
                {groupName}
                <Typography
                  component="span"
                  color="text.secondary"
                  fontSize="0.45em"
                  fontWeight={500}
                  sx={{ ml: 1 }}
                >
                  {readText(group.animal_group_id) ?? groupId}
                </Typography>
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {[
                  speciesName,
                  readText(group.breed_name) ?? readText(group.breed_id),
                  readText(group.sex),
                  `${currentHeadCount ?? "—"} ${
                    currentHeadCount === "1" ? "animal" : "animals"
                  }`,
                ]
                  .filter((value): value is string => Boolean(value))
                  .join(" · ")}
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
                Edit group details
              </Button>
              {canDeleteLivestock && (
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
              )}
            </Stack>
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
                Animal Group Details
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
              Group identity &amp; registration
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
              {details.map(([label, value]) => (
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
            {readText(group.remarks) && (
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
                  {readText(group.remarks)}
                </Typography>
              </Box>
            )}
          </Paper>

          <WeightHistoryCard
            target={{ animal_group_id: groupId }}
            targetName={groupName}
          />

          <VaccinationHistoryCard
            subjectName={groupName}
            subjectType="animal group"
            records={vaccinations}
          />

          <Paper
            variant="outlined"
            sx={{ p: 0, borderRadius: 3, overflow: "hidden" }}
          >
            <Box
              sx={{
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
                  {groupName} · Lifecycle history
              </Typography>
              <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
                {historyTotal} {historyTotal === 1 ? "event" : "events"}
              </Typography>
            </Box>
            <Stack spacing={1.5} sx={{ p: 2.5 }}>
              {history.length === 0 ? (
                <Typography color="text.secondary">
                  No group lifecycle events have been recorded yet.
                </Typography>
              ) : (
                <Stack spacing={1.5}>
                  {history.map((event, index) => {
                    const headCountAffected = readText(
                      event.head_count_affected,
                    );
                    const signedChange = formatSignedChange(
                      event.signed_change,
                    );
                    const headCountAfter = readText(event.head_count_after);

                    return (
                      <Box
                        key={
                          event.lifecycle_event_id ??
                          `${event.event_type ?? "event"}-${event.event_date ?? index}`
                        }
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
                          spacing={1}
                        >
                          <Chip
                            size="small"
                            label={
                              event.event_type?.replace(/_/g, " ") ??
                              "Group event"
                            }
                            sx={{
                              alignSelf: "flex-start",
                              bgcolor: getLifecycleEventColors(event.event_type)
                                .background,
                              color: getLifecycleEventColors(event.event_type)
                                .foreground,
                              fontWeight: 700,
                              textTransform: "capitalize",
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {formatHistoryDate(event.event_date)}
                          </Typography>
                        </Stack>
                        {(headCountAffected !== null ||
                          signedChange !== null ||
                          headCountAfter !== null) && (
                          <Stack
                            direction="row"
                            flexWrap="wrap"
                            columnGap={2}
                            rowGap={0.5}
                            sx={{ mt: 1 }}
                          >
                            {headCountAffected !== null && (
                              <Typography variant="body2">
                                Affected: {headCountAffected}
                              </Typography>
                            )}
                            {signedChange !== null && (
                              <Typography variant="body2">
                                Change: {signedChange}
                              </Typography>
                            )}
                            {headCountAfter !== null && (
                              <Typography variant="body2">
                                Head count after: {headCountAfter}
                              </Typography>
                            )}
                          </Stack>
                        )}
                        {readText(event.remarks) && (
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            {readText(event.remarks)}
                          </Typography>
                        )}
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </Stack>
          </Paper>
          {activityDates.length > 0 && (
            <Typography variant="caption" color="text.secondary">
              {activityDates.join(" · ")}
            </Typography>
          )}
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
    </Box>
  );
}
