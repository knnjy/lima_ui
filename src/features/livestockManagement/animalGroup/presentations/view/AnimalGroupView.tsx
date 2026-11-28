import {
  Alert,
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
import AddIcon from "@mui/icons-material/Add";
import { Link as RouterLink, useParams } from "react-router-dom";
import { supabaseAnimalGroupRepository } from "../../model/repositories/supabaseAnimalGroupRepository";
import type { AnimalGroupRecord, CreateAnimalGroupPayload } from "../../model/entities/AnimalGroup";
import { EmptyAnimalGroupsState } from "../components/EmptyAnimalGroupsState";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";

type GroupStatus = "active" | "closed";
type GroupFilter = "all" | GroupStatus;

const cardSx = {
  backgroundColor: "#fff",
  border: "1px solid #dfe3da",
  borderRadius: "14px",
};

function readAnimalGroupList(response: unknown): AnimalGroupRecord[] {
  if (Array.isArray(response)) return response.filter(isRecord);
  if (!isRecord(response)) return [];
  for (const key of ["data", "animal_groups", "groups", "items"]) {
    const value = response[key];
    if (Array.isArray(value)) return value.filter(isRecord);
  }
  return [];
}

function isRecord(value: unknown): value is AnimalGroupRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getGroupStatus(group: AnimalGroupRecord): GroupStatus {
  return group.status === "closed" ? "closed" : "active";
}

function StatusBadge({ status }: { status: GroupStatus }) {
  const active = status === "active";
  return (
    <Chip
      label={active ? "Active" : "Closed · Sold"}
      size="small"
      sx={{
        color: active ? "#173f2b" : "#50564d",
        backgroundColor: active ? "#e8f3eb" : "#eceee9",
        fontWeight: 600,
      }}
    />
  );
}

function speciesLabel(group: AnimalGroupRecord): string {
  if (typeof group.species_name === "string" && group.species_name.trim()) {
    return group.species_name;
  }
  if (typeof group.species === "string" && group.species.trim()) {
    return group.species;
  }
  return typeof group.species_id === "number"
    ? `Species ${group.species_id}`
    : "Species unavailable";
}

function updatedLabel(value: unknown, status: GroupStatus): string {
  if (typeof value !== "string" || !value) {
    return status === "closed" ? "Sold" : "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  if (status === "closed") {
    return `Sold ${date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    })}`;
  }
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days <= 0) {
    return "Updated today";
  }
  if (days === 1) {
    return "Updated 1 day ago";
  }
  return `Updated ${days} days ago`;
}

export function AnimalGroupView() {
  const { farmId = "" } = useParams();
  const [groups, setGroups] = useState<AnimalGroupRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [filter, setFilter] = useState<GroupFilter>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({ group_name: "", species_id: "1", sex: "mixed", date_established: "", initial_head_count: "0", current_head_count: "0", status: "active", remarks: "" });
  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const result: unknown = await supabaseAnimalGroupRepository.getMyAnimalGroups();
      setGroups(
        readAnimalGroupList(result).filter((group) => group.farm_id === farmId),
      );
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [farmId]);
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
      await load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "We couldn't create the group.");
    } finally {
      setSaving(false);
    }
  };
  useEffect(() => { void load(); }, [load]);
  const label = (group: AnimalGroupRecord) =>
    String(group.group_name || group.animal_group_id || "Animal group");
  const groupId = (group: AnimalGroupRecord) => {
    const id = group.animal_group_id ?? group.group_id ?? group.id;
    return typeof id === "string" || typeof id === "number" ? String(id) : null;
  };
  const activeCount = groups.filter(
    (group) => getGroupStatus(group) === "active",
  ).length;
  const closedCount = groups.length - activeCount;
  const filteredGroups = groups.filter(
    (group) => filter === "all" || getGroupStatus(group) === filter,
  );

  return (
    <Stack spacing={3}>
      <FarmOverviewBanner />
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "flex-start" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack spacing={0.5}>
          <Typography variant="h4" component="h1" fontWeight={700}>
            Animal groups
          </Typography>
          <Typography color="text.secondary">
            Track group identity, current head counts, and the events behind each change.
          </Typography>
        </Stack>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddOpen(true)}
          sx={{
            alignSelf: { xs: "flex-start", sm: "flex-start" },
            backgroundColor: "#173f2b",
            "&:hover": { backgroundColor: "#123420" },
          }}
        >
          Create group
        </Button>
      </Stack>
      {status === "ready" && groups.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          {[
            { value: "all" as const, label: "All", count: groups.length },
            { value: "active" as const, label: "Active", count: activeCount },
            { value: "closed" as const, label: "Closed", count: closedCount },
          ].map((item) => (
            <Chip
              key={item.value}
              label={`${item.label} · ${item.count}`}
              clickable
              onClick={() => setFilter(item.value)}
              sx={{
                color: filter === item.value ? "#fff" : "#173f2b",
                backgroundColor: filter === item.value ? "#173f2b" : "#fff",
                border: "1px solid #dfe3da",
                fontWeight: 600,
              }}
            />
          ))}
        </Stack>
      )}
      {status === "loading" && <Stack direction="row" spacing={2} alignItems="center" role="status"><CircularProgress size={20} /><Typography>Loading animal groups…</Typography></Stack>}
      {status === "error" && <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void load()}>Try again</Button>}>We couldn't load the animal groups for your account.</Alert>}
      {status === "ready" && (groups.length === 0 ? <EmptyAnimalGroupsState onCreateGroup={() => setAddOpen(true)} /> : filteredGroups.length === 0 ? <Paper variant="outlined" sx={{ ...cardSx, p: 2.5 }}><Typography color="text.secondary">No {filter} animal groups.</Typography></Paper> : <Stack spacing={1.5}>{filteredGroups.map((group, index) => {
        const id = groupId(group);
        const groupStatus = getGroupStatus(group);
        const currentCount =
          typeof group.current_head_count === "number"
            ? group.current_head_count
            : "—";
        const sex =
          typeof group.sex === "string" && group.sex
            ? group.sex.charAt(0).toUpperCase() + group.sex.slice(1)
            : "Sex not specified";
        return (
          <Paper
            key={id ?? index}
            variant="outlined"
            sx={{ ...cardSx, p: 2 }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "stretch", sm: "center" }}
              justifyContent="space-between"
              spacing={2}
            >
              <Stack spacing={0.75}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography fontWeight={700}>{label(group)}</Typography>
                  <StatusBadge status={groupStatus} />
                </Stack>
                <Typography color="text.secondary">
                  {speciesLabel(group)} · {sex} ·{" "}
                  {updatedLabel(group.updated_at, groupStatus)}
                </Typography>
              </Stack>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
              >
                <Stack alignItems="center" sx={{ minWidth: 76 }}>
                  <Typography variant="h4" component="p" fontWeight={700}>
                    {currentCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    head
                  </Typography>
                </Stack>
                {id && (
                  <Button
                    component={RouterLink}
                    to={`/farms/${farmId}/animal-groups/${encodeURIComponent(id)}`}
                    variant="outlined"
                    sx={{ flexShrink: 0, color: "#173f2b", borderColor: "#173f2b" }}
                  >
                    View
                  </Button>
                )}
              </Stack>
            </Stack>
          </Paper>
        );
      })}</Stack>)}
      <Dialog open={addOpen} onClose={() => !saving && setAddOpen(false)} fullWidth maxWidth="sm"><DialogTitle>Create an animal group</DialogTitle><form onSubmit={createGroup}><DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        <TextField required label="Group name" value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value })} />
        <TextField required type="number" label="Species ID" value={form.species_id} onChange={(e) => setForm({ ...form, species_id: e.target.value })} />
        <TextField required select SelectProps={{ native: true }} label="Sex" value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}><option value="mixed">Mixed</option><option value="female">Female</option><option value="male">Male</option></TextField>
        <TextField required type="date" label="Date established" InputLabelProps={{ shrink: true }} value={form.date_established} onChange={(e) => setForm({ ...form, date_established: e.target.value })} />
        <TextField required type="number" label="Initial head count" value={form.initial_head_count} onChange={(e) => setForm({ ...form, initial_head_count: e.target.value })} />
        <TextField required type="number" label="Current head count" value={form.current_head_count} onChange={(e) => setForm({ ...form, current_head_count: e.target.value })} />
        <TextField required label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} />
        <TextField label="Remarks" multiline value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        {formError && <Alert severity="error">{formError}</Alert>}
      </Stack></DialogContent><DialogActions><Button onClick={() => setAddOpen(false)} disabled={saving}>Cancel</Button><Button type="submit" variant="contained" disabled={saving}>{saving ? "Saving…" : "Save group"}</Button></DialogActions></form></Dialog>
    </Stack>
  );
}
