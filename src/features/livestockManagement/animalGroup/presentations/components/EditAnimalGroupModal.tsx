import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import type { UpdateAnimalGroupPayload } from "../../model/entities/AnimalGroup";

const REASONS = [
  "died",
  "sold",
  "born",
  "transferred",
  "correction",
  "other",
] as const;
type Reason = (typeof REASONS)[number];
type GroupStatus = "active" | "inactive";

interface Props {
  open: boolean;
  group: {
    name: string;
    currentCount: number;
    status: GroupStatus;
  };
  onSave: (payload: UpdateAnimalGroupPayload) => Promise<void>;
  onClose: () => void;
}

export function EditAnimalGroupModal({
  open,
  group,
  onSave,
  onClose,
}: Props) {
  const [name, setName] = useState(group.name);
  const [count, setCount] = useState(String(group.currentCount));
  const [status, setStatus] = useState<GroupStatus>(group.status);
  const [reason, setReason] = useState<Reason | "">("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setName(group.name);
    setCount(String(group.currentCount));
    setStatus(group.status);
    setReason("");
    setNote("");
    setErrorMessage(null);
  }, [group.currentCount, group.name, group.status, open]);

  const parsedCount = Number(count);
  const countValid =
    count.trim() !== "" &&
    Number.isSafeInteger(parsedCount) &&
    parsedCount >= 0;
  const countValue = countValid ? parsedCount : Number.NaN;
  const countChanged = countValid && countValue !== group.currentCount;
  const valid =
    name.trim() !== "" &&
    countValid &&
    (status === "inactive" || !countChanged || reason !== "");

  const handleStatusChange = (nextStatus: GroupStatus) => {
    setStatus(nextStatus);
    if (nextStatus === "inactive" && countValue !== 0) {
      setCount("0");
      setReason("sold");
    } else if (nextStatus === "active" && status === "inactive") {
      setReason("");
    }
  };

  const adjustCount = (amount: number) => {
    const currentCount = Number.isSafeInteger(parsedCount) ? parsedCount : 0;
    setCount(String(Math.max(0, currentCount + amount)));
  };

  const submit = async () => {
    if (!valid || saving) {
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    try {
      const historyReason = status === "inactive" ? "sold" : reason;
      await onSave({
        group_name: name.trim(),
        current_head_count: countValue,
        status: status === "active" ? "active" : "closed",
        ...(countChanged && historyReason
          ? {
              reason: historyReason,
              note: note.trim() || undefined,
            }
          : {}),
      });
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't save the group changes.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!saving) {
          onClose();
        }
      }}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          backgroundColor: "#fff",
          border: "1px solid #dfe3da",
          borderRadius: "14px",
        },
      }}
      aria-labelledby="edit-animal-group-title"
    >
      <DialogTitle id="edit-animal-group-title">Edit group</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            label="Group name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            fullWidth
          />
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
            <Button
              type="button"
              aria-label="Decrease current head count"
              variant="outlined"
              disabled={status === "inactive" || saving}
              onClick={() => adjustCount(-1)}
              sx={{ minWidth: 44, color: "#173f2b", borderColor: "#dfe3da" }}
            >
              −
            </Button>
            <TextField
              label="Current head count"
              type="number"
              value={count}
              onChange={(event) => setCount(event.target.value)}
              inputProps={{ min: 0, step: 1 }}
              disabled={status === "inactive" || saving}
              required
              sx={{ width: 112 }}
            />
            <Button
              type="button"
              aria-label="Increase current head count"
              variant="outlined"
              disabled={status === "inactive" || saving}
              onClick={() => adjustCount(1)}
              sx={{ minWidth: 44, color: "#173f2b", borderColor: "#dfe3da" }}
            >
              +
            </Button>
            {countChanged && (
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{
                  px: 1.5,
                  py: 0.75,
                  borderRadius: 2,
                  color:
                    countValue < group.currentCount ? "#b42318" : "#237a3b",
                  backgroundColor:
                    countValue < group.currentCount ? "#fde8e7" : "#e5f4e9",
                }}
              >
                {countValue - group.currentCount > 0 ? "+" : "−"}
                {Math.abs(countValue - group.currentCount)} · from{" "}
                {group.currentCount} to {countValue}
              </Typography>
            )}
          </Stack>

          {countChanged && status !== "inactive" && (
            <Box>
              <Typography component="p" fontWeight={600} sx={{ mb: 1 }}>
                Reason for change *
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {REASONS.map((value) => {
                  const selected = reason === value;
                  return (
                    <Button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setReason(value)}
                      variant={selected ? "contained" : "outlined"}
                      sx={{
                        color: selected ? "#fff" : "#173f2b",
                        backgroundColor: selected ? "#173f2b" : "#fff",
                        borderColor: "#173f2b",
                      }}
                    >
                      {value[0].toUpperCase() + value.slice(1)}
                    </Button>
                  );
                })}
              </Stack>
            </Box>
          )}

          {countChanged && (
            <TextField
              label="Note (optional)"
              placeholder="e.g. Found in pen 2"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              fullWidth
            />
          )}

          <Box>
            <Typography component="p" fontWeight={600} sx={{ mb: 1 }}>
              Status
            </Typography>
            <Stack direction="row" spacing={1}>
              {(["active", "inactive"] as const).map((value) => {
                const selected = status === value;
                return (
                  <Button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleStatusChange(value)}
                    variant={selected ? "contained" : "outlined"}
                    sx={{
                      color: selected ? "#fff" : "#173f2b",
                      backgroundColor: selected ? "#173f2b" : "#fff",
                      borderColor: "#173f2b",
                    }}
                  >
                    {value === "active" ? "Active" : "Closed (sold)"}
                  </Button>
                );
              })}
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Closing a group sets its head count to 0 and records a Sold entry.
            </Typography>
          </Box>

          {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          onClick={() => void submit()}
          variant="contained"
          disabled={!valid || saving}
          sx={{
            backgroundColor: "#173f2b",
            "&:hover": { backgroundColor: "#123420" },
          }}
        >
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
