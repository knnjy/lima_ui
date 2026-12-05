import AddIcon from "@mui/icons-material/Add";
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
} from "@mui/material";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../../app/layout/useAppLayoutViewModel";
import { getCurrentUser } from "../../../../authentication/model/auth_model";
import { FarmOverviewBanner } from "../../../../livestockManagement/presentations/components/FarmOverviewBanner";
import type {
  HealthObservationApiRecord,
  HealthObservationDetailApiResponse,
  HealthObservationStatus,
  HealthObservationStatusUpdate,
} from "../../../model/entities/HealthObservation";
import type { SymptomCatalogResponse } from "../../../model/entities/HealthCatalog";
import type { AnimalCatalogItem } from "../../../../livestockManagement/animal/model/entities/Animal";
import type { AnimalGroupCatalogItem } from "../../../../livestockManagement/animalGroup/model/entities/AnimalGroup";
import { healthCatalogRepositoriesImpl } from "../../../model/repositories/healthCatalogRepositoriesImpl";
import { healthObservationRepositoriesImpl } from "../../../model/repositories/healthObservationRepositoriesImpl";
import { supabaseAnimalRepository } from "../../../../livestockManagement/animal/model/repositories/supabaseAnimalRepository";
import { supabaseAnimalGroupRepository } from "../../../../livestockManagement/animalGroup/model/repositories/supabaseAnimalGroupRepository";
import { HealthObservationDetailPanel } from "../components/HealthObservationDetailPanel";
import { HealthObservationEmptyState } from "../components/HealthObservationEmptyState";
import { HealthObservationList } from "../components/HealthObservationList";
import { HealthRecordTabs } from "../components/HealthRecordTabs";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

type LoadStatus = "loading" | "ready" | "error";

export function HealthObservationsView() {
  const appVm = useOutletContext<AppLayoutViewModel>();
  const navigate = useNavigate();
  const { farmId } = useParams<"farmId">();
  const [observations, setObservations] = useState<HealthObservationApiRecord[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedObservationId, setSelectedObservationId] = useState<string | null>(null);
  const [observationDetail, setObservationDetail] =
    useState<HealthObservationDetailApiResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailRetry, setDetailRetry] = useState(0);
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [identityError, setIdentityError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [targetType, setTargetType] =
    useState<"Individual animal" | "Animal group">("Individual animal");
  const [targetId, setTargetId] = useState("");
  const [symptomId, setSymptomId] = useState("");
  const [severity, setSeverity] = useState<
    "mild" | "moderate" | "severe"
  >("mild");
  const [affectedCount, setAffectedCount] = useState("1");
  const [observedAt, setObservedAt] = useState("");
  const [symptomStart, setSymptomStart] = useState("");
  const [notes, setNotes] = useState("");
  const [animals, setAnimals] = useState<AnimalCatalogItem[]>([]);
  const [animalGroups, setAnimalGroups] = useState<AnimalGroupCatalogItem[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomCatalogResponse[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(false);

  useEffect(() => {
    if (appVm.currentFarmRole !== "worker") {
      setCurrentUserId(null);
      setIdentityError(null);
      return;
    }

    let active = true;
    setCurrentUserId(null);
    setIdentityError(null);
    void getCurrentUser()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setIdentityError(error.message);
          return;
        }
        if (!data.user) {
          setIdentityError("No signed-in account was returned.");
          return;
        }
        setCurrentUserId(data.user.id);
      })
      .catch((error: unknown) => {
        if (active) {
          setIdentityError(
            error instanceof Error
              ? error.message
              : "We couldn't verify your account.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [appVm.currentFarmRole]);

  const loadObservations = useCallback(async () => {
    if (!farmId) {
      setLoadStatus("error");
      setLoadError("A farm must be selected to load health observations.");
      return;
    }

    setLoadStatus("loading");
    setLoadError(null);
    try {
      const response =
        await healthObservationRepositoriesImpl.listByFarm(farmId);
      setObservations(response.data);
      setLoadStatus("ready");
    } catch (error) {
      setLoadStatus("error");
      setLoadError(
        error instanceof Error
          ? error.message
          : "We couldn't load health observations.",
      );
    }
  }, [farmId]);

  useEffect(() => {
    setSelectedObservationId(null);
    setObservationDetail(null);
    setDetailError(null);
    setStatusError(null);
    void loadObservations();
  }, [loadObservations]);

  useEffect(() => {
    if (!addOpen || !farmId) return;

    let active = true;
    setOptionsLoading(true);
    Promise.allSettled([
      supabaseAnimalRepository.getAnimalCatalog(farmId),
      supabaseAnimalGroupRepository.getAnimalGroupCatalog(farmId),
      healthCatalogRepositoriesImpl.getSymptoms(),
    ])
      .then(([animalResult, groupResult, symptomResult]) => {
        if (!active) return;
        if (animalResult.status === "fulfilled") {
          setAnimals(animalResult.value);
        } else {
          setAnimals(
            observations
              .filter((observation) => observation.animal_id)
              .map((observation) => ({
                animal_id: observation.animal_id as string,
                identifier_number:
                  observation.animal_identifier_number ?? null,
                name: observation.animal_name ?? null,
                species_id:
                  typeof observation.species_id === "number"
                    ? observation.species_id
                    : null,
              })),
          );
        }
        if (groupResult.status === "fulfilled") {
          setAnimalGroups(groupResult.value);
        } else {
          setAnimalGroups(
            observations
              .flatMap((observation) =>
                observation.animal_group_id
                  ? [
                      {
                        animal_group_id: observation.animal_group_id,
                        group_name:
                          observation.animal_group_name ??
                          observation.animal_group_id,
                      },
                    ]
                  : [],
              ),
          );
        }
        if (symptomResult.status === "fulfilled") {
          setSymptoms(symptomResult.value.data);
        }
      })
      .finally(() => {
        if (active) setOptionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [addOpen, farmId]);

  useEffect(() => {
    if (!farmId || !selectedObservationId) return;

    let active = true;
    setDetailLoading(true);
    setDetailError(null);
    setObservationDetail(null);

    healthObservationRepositoriesImpl
      .getDetail(farmId, selectedObservationId)
      .then((detail) => {
        if (active) setObservationDetail(detail);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDetailError(
          error instanceof Error
            ? error.message
            : "We couldn't load this observation.",
        );
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });

    return () => {
      active = false;
    };
  }, [farmId, selectedObservationId, detailRetry]);

  const selectObservation = (observationId: string) => {
    if (statusSaving) return;
    setObservationDetail(null);
    setDetailError(null);
    setStatusError(null);
    setDetailLoading(true);
    setSelectedObservationId(observationId);
  };

  const currentObservationDetail =
    observationDetail !== null &&
    observationDetail.farm_id === farmId &&
    observationDetail.observation_id === selectedObservationId
      ? observationDetail
      : null;
  const canEditObservationStatus =
    appVm.permissions.canUpdateObservationStatus(
      currentObservationDetail?.recorded_by ?? null,
      currentUserId,
    );
  const statusEditDisabledReason = canEditObservationStatus
    ? null
    : appVm.currentFarmRole === "worker"
      ? identityError
        ? `We couldn't verify your account, so status editing is unavailable. ${identityError}`
        : currentUserId
          ? "Workers can update status only on observations they recorded."
          : "Checking your account before enabling status edits…"
      : "Status editing is unavailable for this farm role.";

  const updateObservationStatus = async (
    status: HealthObservationStatus,
  ): Promise<boolean> => {
    if (!farmId || !selectedObservationId) return false;
    if (!currentObservationDetail) {
      setStatusError("Load the selected observation before editing its status.");
      return false;
    }
    if (
      !appVm.permissions.canUpdateObservationStatus(
        currentObservationDetail?.recorded_by ?? null,
        currentUserId,
      )
    ) {
      setStatusError(
        statusEditDisabledReason ??
          "You don't have permission to update this observation.",
      );
      return false;
    }
    if (status === currentObservationDetail?.status) return true;

    const observationId = selectedObservationId;
    const payload: HealthObservationStatusUpdate = { status };
    setStatusSaving(true);
    setStatusError(null);
    try {
      const updated =
        await healthObservationRepositoriesImpl.updateObservationStatus(
          farmId,
          observationId,
          payload,
        );
      const updatedStatus = updated?.status ?? status;

      setObservationDetail((current) =>
        current?.farm_id === farmId &&
        current.observation_id === observationId
          ? {
              ...current,
              ...(updated ?? {}),
              status: updatedStatus,
              resolved_at: updated ? updated.resolved_at : current.resolved_at,
            }
          : current,
      );
      setObservations((current) =>
        current.map((observation) =>
          observation.farm_id === farmId &&
          observation.observation_id === observationId
            ? {
                ...observation,
                status: updatedStatus,
                resolved_at: updated
                  ? updated.resolved_at
                  : observation.resolved_at,
              }
            : observation,
        ),
      );
      return true;
    } catch (error) {
      setStatusError(
        error instanceof Error
          ? error.message
          : "We couldn't update the observation status.",
      );
      return false;
    } finally {
      setStatusSaving(false);
    }
  };

  const createObservation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!farmId || !targetId.trim() || !symptomId.trim() || !observedAt) {
      setAddError("Enter a target, symptom, and observed date.");
      return;
    }

    const observedDate = new Date(observedAt);
    if (Number.isNaN(observedDate.getTime())) {
      setAddError("Enter a valid observed date.");
      return;
    }

    const parsedAffectedCount = Number(affectedCount);
    if (
      targetType === "Animal group" &&
      (!Number.isInteger(parsedAffectedCount) || parsedAffectedCount < 1)
    ) {
      setAddError("Affected count must be a positive whole number.");
      return;
    }

    setSaving(true);
    setAddError(null);
    try {
      await healthObservationRepositoriesImpl.createObservation(farmId, {
        ...(targetType === "Animal group"
          ? {
              animal_group_id: targetId.trim(),
              affected_count: parsedAffectedCount,
            }
          : { animal_id: targetId.trim(), affected_count: 1 }),
        severity,
        notes: notes.trim() || null,
        symptom_start_date: symptomStart
          ? symptomStart.split("T", 1)[0]
          : null,
        observed_at: observedDate.toISOString(),
        symptoms: [{ symptom_id: symptomId.trim() }],
      });
      setAddOpen(false);
      setTargetId("");
      setSymptomId("");
      setObservedAt("");
      setSymptomStart("");
      setNotes("");
      await loadObservations();
    } catch (error) {
      setAddError(
        error instanceof Error
          ? error.message
          : "We couldn't create the health observation.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack
      spacing={2.5}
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
        title="Health observations"
        titleComponent="h1"
        description="Review health observation records for this farm."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddOpen(true)}
            sx={{ whiteSpace: "nowrap" }}
          >
            Create Observation Report
          </Button>
        }
      />

      <HealthRecordTabs
        onVaccinationsClick={() =>
          navigate(`/farms/${farmId}/health-records/treatments-vaccinations`)
        }
      />

      {loadStatus === "loading" && (
        <Alert severity="info">Loading health observations…</Alert>
      )}
      {loadStatus === "error" && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void loadObservations()}
            >
              Retry
            </Button>
          }
        >
          {loadError ?? "We couldn't load health observations."}
        </Alert>
      )}
      {loadStatus === "ready" &&
        (observations.length === 0 ? (
          <HealthObservationEmptyState />
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: selectedObservationId
                ? {
                    xs: "minmax(0, 1fr)",
                    lg: "minmax(0, 1.2fr) minmax(320px, 0.8fr)",
                  }
                : "minmax(0, 1fr)",
              gap: 2,
              alignItems: "start",
            }}
          >
            <HealthObservationList
              observations={observations}
              selectedObservationId={selectedObservationId}
              onSelectObservation={selectObservation}
            />
            {selectedObservationId && (
              <HealthObservationDetailPanel
                observation={currentObservationDetail}
                loading={detailLoading}
                error={detailError}
                statusError={statusError}
                statusSaving={statusSaving}
                canEditStatus={canEditObservationStatus}
                statusEditDisabledReason={statusEditDisabledReason}
                onStatusChange={updateObservationStatus}
                onRetry={() => setDetailRetry((current) => current + 1)}
              />
            )}
          </Box>
        ))}
      <Dialog
        open={addOpen}
        onClose={() => !saving && setAddOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add health observation</DialogTitle>
        <form onSubmit={(event) => void createObservation(event)}>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                select
                label="Target type"
                value={targetType}
                onChange={(event) => {
                  setTargetType(
                    event.target.value as "Individual animal" | "Animal group",
                  );
                  setTargetId("");
                }}
                SelectProps={{ native: true }}
              >
                <option value="Individual animal">Individual animal</option>
                <option value="Animal group">Animal group</option>
              </TextField>
              <TextField
                select
                required
                label={
                  targetType === "Animal group"
                    ? "Animal group"
                    : "Animal"
                }
                value={targetId}
                onChange={(event) => setTargetId(event.target.value)}
                SelectProps={{ native: true }}
                InputLabelProps={{ shrink: true }}
              >
                <option value="" disabled>
                  {optionsLoading ? "Loading..." : "Select a target"}
                </option>
                {targetType === "Animal group"
                  ? animalGroups.map((group) => {
                      const groupId = group.animal_group_id;
                      return (
                        <option key={groupId} value={groupId}>
                          {group.group_name}
                        </option>
                      );
                    })
                  : animals.map((animal) => {
                      const animalId = animal.animal_id ?? "";
                      const name = String(animal.name ?? "").trim();
                      const identifier = String(
                        animal.identifier_number ?? "",
                      ).trim();
                      const label =
                        name && identifier
                          ? `${name} · ${identifier}`
                          : name || identifier || "Unnamed animal";
                      return (
                        <option key={animalId} value={animalId}>
                          {label}
                        </option>
                      );
                    })}
              </TextField>
              <TextField
                select
                required
                label="Symptom"
                value={symptomId}
                onChange={(event) => setSymptomId(event.target.value)}
                SelectProps={{ native: true }}
                InputLabelProps={{ shrink: true }}
              >
                <option value="" disabled>
                  {optionsLoading ? "Loading..." : "Select a symptom"}
                </option>
                {symptoms.map((symptom) => (
                  <option key={symptom.symptom_id} value={symptom.symptom_id}>
                    {symptom.name_english ?? symptom.name}
                  </option>
                ))}
              </TextField>
              <TextField
                select
                label="Severity"
                value={severity}
                onChange={(event) =>
                  setSeverity(
                    event.target.value as "mild" | "moderate" | "severe",
                  )
                }
                SelectProps={{ native: true }}
              >
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </TextField>
              {targetType === "Animal group" && (
                <TextField
                  required
                  type="number"
                  label="Affected count"
                  inputProps={{ min: 1, step: 1 }}
                  value={affectedCount}
                  onChange={(event) => setAffectedCount(event.target.value)}
                />
              )}
              <TextField
                required
                type="datetime-local"
                label="Observed at"
                InputLabelProps={{ shrink: true }}
                value={observedAt}
                onChange={(event) => setObservedAt(event.target.value)}
              />
              <TextField
                type="datetime-local"
                label="Symptom start"
                InputLabelProps={{ shrink: true }}
                value={symptomStart}
                onChange={(event) => setSymptomStart(event.target.value)}
              />
              <TextField
                label="Notes"
                multiline
                minRows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
              {addError && <Alert severity="error">{addError}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving..." : "Add observation"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Stack>
  );
}
