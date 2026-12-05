import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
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
import { type FormEvent, useEffect, useState } from "react";
import type { PageMetaApi } from "../../../../shared/model/PageMetaApi";
import type {
  WeightRecordQuery,
  WeightRecordResponse,
} from "../../model/entities/weightRecordEntity";
import { weightRecordRepositoriesImpl } from "../../model/repositories/weightRecordRepositoriesImpl";

const PAGE_SIZE = 10;

interface Props {
  target: WeightRecordQuery;
  targetName: string;
}

function getTodayLocalDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatWeighedOn(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
    }).format(new Date(`${value}T00:00:00`));
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function WeightHistoryCard({ target, targetName }: Props) {
  const animalId = target.animal_id ?? null;
  const animalGroupId = target.animal_group_id ?? null;
  const [records, setRecords] = useState<WeightRecordResponse[]>([]);
  const [meta, setMeta] = useState<PageMetaApi>({
    page: 1,
    page_size: PAGE_SIZE,
    total: 0,
    total_pages: 0,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [weightKg, setWeightKg] = useState("");
  const [weighedOn, setWeighedOn] = useState(getTodayLocalDate);
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void weightRecordRepositoriesImpl
      .listRecords({
        ...(animalId ? { animal_id: animalId } : {}),
        ...(animalGroupId ? { animal_group_id: animalGroupId } : {}),
      }, page, PAGE_SIZE)
      .then((response) => {
        if (active) {
          setRecords(response.data);
          setMeta(response.meta);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "We couldn't load weight history.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [animalId, animalGroupId, page, refreshKey]);

  const openCreateDialog = () => {
    setWeightKg("");
    setWeighedOn(getTodayLocalDate());
    setRemarks("");
    setSubmitError(null);
    setDialogOpen(true);
  };

  const handleCreateRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSubmitError(null);

    try {
      await weightRecordRepositoriesImpl.createRecord({
        ...(animalId ? { animal_id: animalId } : {}),
        ...(animalGroupId ? { animal_group_id: animalGroupId } : {}),
        weight_kg: Number(weightKg),
        weighed_on: weighedOn || getTodayLocalDate(),
        remarks: remarks.trim() || null,
      });
      setDialogOpen(false);
      setPage(1);
      setRefreshKey((key) => key + 1);
    } catch (createError: unknown) {
      setSubmitError(
        createError instanceof Error
          ? createError.message
          : "We couldn't save the weight record.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={{ p: 0, borderRadius: 3, overflow: "hidden" }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={1}
        sx={{
          px: 2.5,
          py: 1.5,
          bgcolor: "primary.main",
          color: "common.white",
        }}
      >
        <Box>
          <Typography
            variant="h6"
            component="h2"
            fontWeight={700}
            color="common.white"
          >
            Weight history (kg)
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
            {meta.total} {meta.total === 1 ? "record" : "records"}
          </Typography>
        </Box>
        <Button
          variant="contained"
          onClick={openCreateDialog}
          sx={{
            bgcolor: "common.white",
            color: "primary.main",
            "&:hover": { bgcolor: "grey.100" },
          }}
        >
          Add weight
        </Button>
      </Stack>
      <Stack spacing={1.5} sx={{ p: 2.5 }}>
        {loading && (
          <Stack direction="row" spacing={1.5} alignItems="center" role="status">
            <CircularProgress size={18} />
            <Typography variant="body2">Loading weight history…</Typography>
          </Stack>
        )}
        {error && <Alert severity="error">{error}</Alert>}
        {!loading && !error && records.length === 0 && (
          <Typography color="text.secondary">
            No weight records have been recorded yet.
          </Typography>
        )}
        {!loading && !error && records.length > 0 && (
          <TableContainer>
            <Table aria-label={`${targetName} weight history`}>
              <TableHead>
                <TableRow>
                  <TableCell>Weighed on</TableCell>
                  <TableCell>Weight</TableCell>
                  <TableCell>Head count sampled</TableCell>
                  <TableCell>Remarks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.weight_id}>
                    <TableCell>{formatWeighedOn(record.weighed_on)}</TableCell>
                    <TableCell>{record.weight_kg} kg</TableCell>
                    <TableCell>{record.head_count_sampled ?? "—"}</TableCell>
                    <TableCell>{record.remarks ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {!loading && !error && meta.total_pages > 1 && (
          <Stack spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              Showing {(meta.page - 1) * meta.page_size + 1}–
              {Math.min(meta.page * meta.page_size, meta.total)} of {meta.total}
            </Typography>
            <Pagination
              count={meta.total_pages}
              page={page}
              onChange={(_, selectedPage) => setPage(selectedPage)}
              color="primary"
              disabled={loading}
              aria-label="Weight history pages"
            />
          </Stack>
        )}
      </Stack>
      <Dialog
        open={dialogOpen}
        onClose={() => {
          if (!saving) setDialogOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleCreateRecord}>
          <DialogTitle>Add weight record</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {submitError && <Alert severity="error">{submitError}</Alert>}
              <TextField
                label="Weight (kg)"
                type="number"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
                inputProps={{ min: 0.01, step: "any" }}
                required
                fullWidth
              />
              <TextField
                label="Weighed on"
                type="date"
                value={weighedOn}
                onChange={(event) => setWeighedOn(event.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Remarks"
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                multiline
                minRows={2}
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : "Save weight"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Paper>
  );
}
