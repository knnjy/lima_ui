import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Link,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { apiClient } from "../../../../../app/providers/clients/api_client";
import { SpeciesEndpoints } from "../../../../../app/providers/endpoints/species_endpoints";
import type {
  AnimalGroupHistoryRecord,
  AnimalGroupRecord,
  UpdateAnimalGroupPayload,
} from "../../model/entities/AnimalGroup";
import { supabaseAnimalGroupRepository } from "../../model/repositories/supabaseAnimalGroupRepository";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";
import { EditAnimalGroupModal } from "../components/EditAnimalGroupModal";

type LoadStatus = "loading" | "error" | "ready";
type GroupStatus = "active" | "closed";

const cardSx = {
  backgroundColor: "#fff",
  border: "1px solid #dfe3da",
  borderRadius: "14px",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function displayText(value: unknown, fallback = "—"): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" || !value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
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

function SummaryCard({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <Card variant="outlined" sx={{ ...cardSx, height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography
          variant="h5"
          fontWeight={700}
          sx={{ mt: 1, overflowWrap: "anywhere", color: valueColor }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

function HistoryList({ items }: { items: AnimalGroupHistoryRecord[] }) {
  if (items.length === 0) {
    return (
      <Paper variant="outlined" sx={{ ...cardSx, p: 2.5 }}>
        <Typography color="text.secondary">
          No changes yet. Edits to the head count will appear here.
        </Typography>
      </Paper>
    );
  }

  const sortedItems = [...items].sort(
    (first, second) =>
      new Date(second.changed_at).getTime() -
      new Date(first.changed_at).getTime(),
  );

  return (
    <Paper
      component="ul"
      variant="outlined"
      sx={{ ...cardSx, p: 0, m: 0, listStyle: "none" }}
    >
      {sortedItems.map((item, index) => {
        const difference = item.new_count - item.previous_count;
        const reason =
          item.reason.charAt(0).toUpperCase() + item.reason.slice(1);
        const reasonColors =
          item.reason === "died"
            ? { color: "#a61b1b", backgroundColor: "#fde8e7" }
            : item.reason === "sold"
              ? { color: "#7a4b00", backgroundColor: "#fff1c2" }
              : item.reason === "born"
                ? { color: "#176b37", backgroundColor: "#e5f4e9" }
                : { color: "#50564d", backgroundColor: "#eceee9" };
        return (
          <Box
            component="li"
            key={item.history_id}
            sx={{
              p: 2,
              borderBottom:
                index === sortedItems.length - 1 ? "none" : "1px solid",
              borderColor: "divider",
              display: "flex",
              flexWrap: { xs: "wrap", sm: "nowrap" },
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Stack spacing={0.5}>
              <Typography fontWeight={700}>
                {item.previous_count} → {item.new_count}{" "}
                <Box
                  component="span"
                  sx={{
                    color:
                      difference < 0
                        ? "#b42318"
                        : difference > 0
                          ? "#237a3b"
                          : "text.secondary",
                  }}
                >
                  ({difference > 0 ? "+" : ""}
                  {difference})
                </Box>
              </Typography>
              <Chip
                label={reason}
                size="small"
                sx={{
                  ...reasonColors,
                  width: "fit-content",
                  fontWeight: 600,
                }}
              />
              {item.note && (
                <Typography variant="body2" color="text.secondary">
                  {item.note}
                </Typography>
              )}
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
              {formatDateTime(item.changed_at)}
            </Typography>
          </Box>
        );
      })}
    </Paper>
  );
}

export function AnimalGroupDetailPage() {
  const { farmId = "", groupId = "" } = useParams();
  const [group, setGroup] = useState<AnimalGroupRecord | null>(null);
  const [groupStatus, setGroupStatus] = useState<LoadStatus>("loading");
  const [groupError, setGroupError] = useState<string | null>(null);
  const [speciesName, setSpeciesName] = useState<string | null>(null);
  const [speciesError, setSpeciesError] = useState<string | null>(null);
  const [history, setHistory] = useState<AnimalGroupHistoryRecord[]>([]);
  const [historyStatus, setHistoryStatus] = useState<LoadStatus>("loading");
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const loadGroup = useCallback(async () => {
    setGroupStatus("loading");
    setGroupError(null);
    setSpeciesError(null);
    setSpeciesName(null);

    try {
      const result = await supabaseAnimalGroupRepository.getAnimalGroup(groupId);
      if (!isRecord(result) || result.farm_id !== farmId) {
        throw new Error("This animal group does not belong to the selected farm.");
      }

      setGroup(result);
      setGroupStatus("ready");

      if (typeof result.species_name === "string") {
        setSpeciesName(result.species_name);
        return;
      }
      if (typeof result.species_id !== "number") {
        setSpeciesError("Species information is not available for this group.");
        return;
      }

      try {
        const species: unknown = await apiClient.get(
          SpeciesEndpoints.getById(result.species_id),
        );
        if (!isRecord(species) || typeof species.species_name !== "string") {
          throw new Error("The species response did not include a name.");
        }
        setSpeciesName(species.species_name);
      } catch (error) {
        setSpeciesError(
          error instanceof Error
            ? error.message
            : "We couldn't load the species name.",
        );
      }
    } catch (error) {
      setGroupError(
        error instanceof Error
          ? error.message
          : "We couldn't load this animal group.",
      );
      setGroupStatus("error");
    }
  }, [farmId, groupId]);

  const loadHistory = useCallback(async () => {
    setHistoryStatus("loading");
    setHistoryError(null);
    try {
      const records =
        await supabaseAnimalGroupRepository.getAnimalGroupHistory(groupId);
      setHistory(records);
      setHistoryStatus("ready");
    } catch (error) {
      setHistoryError(
        error instanceof Error
          ? error.message
          : "We couldn't load this group's history.",
      );
      setHistoryStatus("error");
    }
  }, [groupId]);

  useEffect(() => {
    void loadGroup();
  }, [loadGroup]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleSave = useCallback(
    async (payload: UpdateAnimalGroupPayload) => {
      await supabaseAnimalGroupRepository.updateAnimalGroup(groupId, payload);
      await Promise.all([loadGroup(), loadHistory()]);
    },
    [groupId, loadGroup, loadHistory],
  );

  const initialHeadCount =
    typeof group?.initial_head_count === "number"
      ? group.initial_head_count
      : null;
  const currentHeadCount =
    typeof group?.current_head_count === "number"
      ? group.current_head_count
      : null;
  const netChange =
    initialHeadCount !== null && currentHeadCount !== null
      ? currentHeadCount - initialHeadCount
      : null;
  const netChangeText =
    netChange === null ? "—" : `${netChange > 0 ? "+" : ""}${netChange}`;
  const status: GroupStatus = group?.status === "closed" ? "closed" : "active";
  const breedName =
    typeof group?.breed_name === "string"
      ? group.breed_name
      : "Breed not specified";

  return (
    <Stack spacing={3}>
      <FarmOverviewBanner />
      {groupStatus === "loading" && (
        <Stack direction="row" spacing={2} alignItems="center" role="status">
          <CircularProgress size={20} />
          <Typography>Loading animal group…</Typography>
        </Stack>
      )}

      {groupStatus === "error" && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadGroup()}>
              Try again
            </Button>
          }
        >
          {groupError}
        </Alert>
      )}

      {groupStatus === "ready" && group && (
        <>
          <Link
            component={RouterLink}
            to={`/farms/${farmId}/animal-groups`}
            underline="hover"
            color="primary"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              width: "fit-content",
            }}
          >
            <ArrowBackIcon fontSize="small" />
            Back to animal groups
          </Link>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
          >
            <Stack spacing={0.75}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="h4" component="h1" fontWeight={700}>
                  {displayText(group.group_name, "Animal group")}
                </Typography>
                <StatusBadge status={status} />
              </Stack>
              <Typography color="text.secondary">
                {speciesName ?? (speciesError ? "Species unavailable" : "Loading species…")} ·{" "}
                {breedName} · {displayText(group.sex)}
              </Typography>
            </Stack>
            <Button
              variant="outlined"
              onClick={() => setEditing(true)}
              startIcon={<EditOutlinedIcon />}
              sx={{ color: "#173f2b", borderColor: "#173f2b" }}
            >
              Edit group
            </Button>
          </Stack>

          {speciesError && <Alert severity="warning">{speciesError}</Alert>}
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
            }}
          >
            <SummaryCard
              label="Current head count"
              value={currentHeadCount === null ? "—" : String(currentHeadCount)}
            />
            <SummaryCard
              label="Initial head count"
              value={initialHeadCount === null ? "—" : String(initialHeadCount)}
            />
            <SummaryCard
              label="Net change"
              value={netChangeText}
              valueColor={netChange !== null && netChange < 0 ? "#b42318" : undefined}
            />
            <SummaryCard
              label="Established"
              value={formatDate(group.date_established)}
            />
          </Box>

          <Typography variant="caption" color="text.secondary">
            Last updated {formatDate(group.updated_at)}
          </Typography>

          <Stack spacing={1.5}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography variant="h6" component="h2" fontWeight={700}>
                History
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Newest first
              </Typography>
            </Stack>
            {historyStatus === "loading" && (
              <Stack direction="row" spacing={2} alignItems="center" role="status">
                <CircularProgress size={20} />
                <Typography>Loading group history…</Typography>
              </Stack>
            )}
            {historyStatus === "error" && (
              <Alert
                severity="error"
                action={
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => void loadHistory()}
                  >
                    Try again
                  </Button>
                }
              >
                {historyError}
              </Alert>
            )}
            {historyStatus === "ready" && <HistoryList items={history} />}
          </Stack>

          <EditAnimalGroupModal
            open={editing}
            group={{
              name: displayText(group.group_name, "Animal group"),
              currentCount: currentHeadCount ?? 0,
              status: status === "closed" ? "inactive" : "active",
            }}
            onSave={handleSave}
            onClose={() => setEditing(false)}
          />
        </>
      )}
    </Stack>
  );
}
