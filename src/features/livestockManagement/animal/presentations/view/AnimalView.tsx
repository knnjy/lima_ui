import {
  Alert,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import type { AnimalSpeciesCount } from "../../model/entities/Animal";
import { EmptyAnimalState } from "../components/EmptyAnimalState";
import { AnimalFormDialog } from "../components/AnimalFormDialog";
import { DesignAnimalsPage } from "./DesignAnimalsPage";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";
import type { SpeciesRecord } from "../../model/entities/Species";
import { supabaseAnimalGroupRepository } from "../../../animalGroup/model/repositories/supabaseAnimalGroupRepository";
import type { AnimalGroupSpeciesCount } from "../../../animalGroup/model/entities/AnimalGroup";
import { healthObservationRepositoriesImpl } from "../../../../health/model/repositories/healthObservationRepositoriesImpl";

export function AnimalView() {
  const { farmId = "" } = useParams();
  const navigate = useNavigate();
  const [speciesCounts, setSpeciesCounts] = useState<AnimalSpeciesCount[]>([]);
  const [groupSpeciesCounts, setGroupSpeciesCounts] = useState<AnimalGroupSpeciesCount[]>([]);
  const [totalAnimalCount, setTotalAnimalCount] = useState(0);
  const [species, setSpecies] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [groupCountStatus, setGroupCountStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [groupCountError, setGroupCountError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewSummary, setReviewSummary] = useState<string | null>(null);
  const [reviewStatus, setReviewStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [reviewError, setReviewError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!farmId) {
      setLoadError("A farm must be selected to load animal records.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setLoadError(null);
    try {
      const [speciesList, countResponse] = await Promise.all([
        supabaseSpeciesRepository.getSpecies(),
        supabaseAnimalRepository.getAnimalSpeciesCounts(farmId),
      ]);
      setSpecies(speciesList);
      setSpeciesCounts(countResponse.data);
      setTotalAnimalCount(countResponse.total_animal_count);
      setStatus("ready");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unexpected error while loading animals.");
      setStatus("error");
    }
  }, [farmId]);

  const loadGroupCounts = useCallback(async () => {
    if (!farmId) {
      setGroupCountStatus("error");
      setGroupCountError(
        "A farm must be selected to load animal group counts.",
      );
      return;
    }

    setGroupCountStatus("loading");
    setGroupCountError(null);
    try {
      const response =
        await supabaseAnimalGroupRepository.getAnimalGroupSpeciesCounts(farmId);
      setGroupSpeciesCounts(response.data);
      setGroupCountStatus("ready");
    } catch (error) {
      setGroupSpeciesCounts([]);
      setGroupCountError(
        error instanceof Error
          ? error.message
          : "We couldn't load animal group counts.",
      );
      setGroupCountStatus("error");
    }
  }, [farmId]);

  const loadHealthReview = useCallback(async () => {
    if (!farmId) {
      setReviewStatus("error");
      setReviewError("A farm must be selected to load health observations.");
      return;
    }

    setReviewStatus("loading");
    setReviewError(null);
    try {
      const response = await healthObservationRepositoriesImpl.listByFarm(
        farmId,
        1,
        50,
      );
      const activeObservations = response.data.filter(
        (observation) => observation.status === "active",
      );
      const latestObservation = [...activeObservations].sort(
        (left, right) =>
          (Date.parse(right.observed_at) || 0) -
          (Date.parse(left.observed_at) || 0),
      )[0];
      const targetName =
        latestObservation?.animal_group_name ??
        latestObservation?.animal_name;

      setReviewCount(activeObservations.length);
      setReviewSummary(
        latestObservation?.notes?.trim() ||
          (targetName ? `Latest active record: ${targetName}.` : null),
      );
      setReviewStatus("ready");
    } catch (error) {
      setReviewStatus("error");
      setReviewError(
        error instanceof Error
          ? error.message
          : "We couldn't load health observations.",
      );
    }
  }, [farmId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void loadGroupCounts(); }, [loadGroupCounts]);
  useEffect(() => { void loadHealthReview(); }, [loadHealthReview]);

  return (
    <>
      <DesignAnimalsPage
        speciesCounts={status === "ready" ? speciesCounts : []}
        groupSpeciesCounts={status === "ready" ? groupSpeciesCounts : []}
        totalAnimalCount={status === "ready" ? totalAnimalCount : 0}
        animalDataStatus={status}
        animalDataError={loadError}
        species={species}
        reviewCount={reviewCount}
        reviewSummary={reviewSummary}
        reviewStatus={reviewStatus}
        reviewError={reviewError}
        onAddAnimal={() => setAddOpen(true)}
        onRetryAnimalData={() => void load()}
        onSelectSpecies={(speciesId, speciesName) =>
          navigate(
            `/farms/${farmId}/livestock/animals/${encodeURIComponent(speciesId)}?name=${encodeURIComponent(speciesName)}`,
          )
        }
        onReviewHealth={() => navigate(`/farms/${farmId}/health-records`)}
        onRetryHealthReview={() => void loadHealthReview()}
      >
        {status === "loading" && (
          <Stack direction="row" spacing={2} alignItems="center" role="status">
            <CircularProgress size={20} />
            <Typography>Loading animals…</Typography>
          </Stack>
        )}
        {groupCountStatus === "error" && (
          <Alert
            severity="warning"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void loadGroupCounts()}
              >
                Retry
              </Button>
            }
          >
            Animal group counts are unavailable
            {groupCountError ? `: ${groupCountError}` : "."}
          </Alert>
        )}
        {status === "ready" && totalAnimalCount === 0 && (
          <EmptyAnimalState onAddAnimal={() => setAddOpen(true)} />
        )}
      </DesignAnimalsPage>
      <AnimalFormDialog
        open={addOpen}
        farmId={farmId}
        mode="add"
        onClose={() => setAddOpen(false)}
        onSaved={load}
      />
    </>
  );
}
