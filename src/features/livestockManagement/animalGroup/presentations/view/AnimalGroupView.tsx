import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Pagination, Paper, Stack, TextField, Typography } from "@mui/material";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import AddIcon from "@mui/icons-material/Add";
import { useParams } from "react-router-dom";
import { supabaseAnimalGroupRepository } from "../../model/repositories/supabaseAnimalGroupRepository";
import type { AnimalGroupRecord, CreateAnimalGroupPayload } from "../../model/entities/AnimalGroup";
import type { SpeciesRecord } from "../../../animal/model/entities/Species";
import { supabaseSpeciesRepository } from "../../../animal/model/repositories/supabaseSpeciesRepository";
import { EmptyAnimalGroupsState } from "../components/EmptyAnimalGroupsState";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";

const ANIMAL_GROUPS_PAGE_SIZE = 10;

export function AnimalGroupView() {
  const { farmId = "" } = useParams();
  const [groups, setGroups] = useState<AnimalGroupRecord[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [speciesOptions, setSpeciesOptions] = useState<SpeciesRecord[]>([]);
  const [speciesLoading, setSpeciesLoading] = useState(false);
  const [form, setForm] = useState({ group_name: "", species_id: "1", sex: "mixed", date_established: "", initial_head_count: "0", current_head_count: "0", status: "active", remarks: "" });
  const load = useCallback(async (requestedPage: number) => {
    setStatus("loading");
    try {
      const result = await supabaseAnimalGroupRepository.getMyAnimalGroups(
        farmId,
        requestedPage,
        ANIMAL_GROUPS_PAGE_SIZE,
      );
      setGroups(result.data);
      setTotalPages(Math.max(1, result.meta.total_pages));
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
      await load(page);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "We couldn't create the group.");
    } finally {
      setSaving(false);
    }
  };
  useEffect(() => { void load(page); }, [load, page]);
  useEffect(() => {
    if (!addOpen) return;
    let active = true;
    setSpeciesLoading(true);
    void supabaseSpeciesRepository.getSpecies().then((species) => {
      if (!active) return;
      setSpeciesOptions(species);
      if (species.length > 0 && !species.some((item) => String(item.species_id) === form.species_id)) {
        setForm((current) => ({ ...current, species_id: String(species[0].species_id) }));
      }
    }).catch((error: unknown) => {
      if (active) setFormError(error instanceof Error ? error.message : "We couldn't load the species list.");
    }).finally(() => {
      if (active) setSpeciesLoading(false);
    });
    return () => { active = false; };
  }, [addOpen]);
  const label = (group: AnimalGroupRecord) => String(group.group_name || group.animal_group_id || "Animal group");

  return (
    <Stack spacing={3}>
      <FarmOverviewBanner />
      <Stack spacing={0.5}>
        <Typography variant="h5" component="h1" fontWeight={700} color="primary">
          Animal groups
        </Typography>
        <Typography color="text.secondary">
          Track group identity, current head counts, and the events behind each change.
        </Typography>
      </Stack>
      <Stack direction="row" justifyContent="flex-end"><Button variant="contained" startIcon={<AddIcon />} onClick={() => setAddOpen(true)}>Create group</Button></Stack>
      {status === "loading" && <Stack direction="row" spacing={2} alignItems="center" role="status"><CircularProgress size={20} /><Typography>Loading animal groups…</Typography></Stack>}
      {status === "error" && <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void load(page)}>Try again</Button>}>We couldn't load the animal groups for your account.</Alert>}
      {status === "ready" && (groups.length === 0 ? <EmptyAnimalGroupsState onCreateGroup={() => setAddOpen(true)} /> : <Stack spacing={2}>
        <Stack spacing={1.5}>{groups.map((group, index) => <Paper key={String(group.animal_group_id ?? group.id ?? index)} variant="outlined" sx={{ p: 2, borderRadius: 3 }}><Typography fontWeight={700}>{label(group)}</Typography><Typography color="text.secondary">{[group.sex, group.status, group.current_head_count != null ? `${group.current_head_count} head` : null].filter(Boolean).join(" · ")}</Typography></Paper>)}</Stack>
        {totalPages > 1
          ? <Pagination count={totalPages} page={page} onChange={(_, selectedPage) => setPage(selectedPage)} color="primary" sx={{ alignSelf: "center" }} />
          : <Typography variant="body2" color="text.secondary" textAlign="center">Page {page} of {totalPages}</Typography>}
      </Stack>)}
      <Dialog open={addOpen} onClose={() => !saving && setAddOpen(false)} fullWidth maxWidth="sm"><DialogTitle>Create an animal group</DialogTitle><form onSubmit={createGroup}><DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        <TextField required label="Group name" value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value })} />
        <TextField required select SelectProps={{ native: true }} label="Species" value={form.species_id} disabled={speciesLoading || speciesOptions.length === 0} helperText={speciesLoading ? "Loading species…" : "Choose a species. Its numeric ID is sent to the API."} onChange={(e) => setForm({ ...form, species_id: e.target.value })}>{speciesOptions.map((species) => <option key={species.species_id} value={species.species_id}>{species.species_name}</option>)}</TextField>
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
