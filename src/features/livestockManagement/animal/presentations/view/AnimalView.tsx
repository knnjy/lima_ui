import { Alert, Button, CircularProgress, Stack, Typography } from "@mui/material";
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

export function AnimalView() {
  const { farmId = "" } = useParams();
  const navigate = useNavigate();
  const [speciesCounts, setSpeciesCounts] = useState<AnimalSpeciesCount[]>([]);
  const [groupSpeciesCounts, setGroupSpeciesCounts] = useState<AnimalGroupSpeciesCount[]>([]);
  const [totalAnimalCount, setTotalAnimalCount] = useState(0);
  const [totalAnimalGroupCount, setTotalAnimalGroupCount] = useState(0);
  const [species, setSpecies] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const load = useCallback(async () => {
    setStatus("loading");
    setLoadError(null);
    try {
      const [speciesList, countResponse, groupCountResponse] = await Promise.all([
        supabaseSpeciesRepository.getSpecies(),
        supabaseAnimalRepository.getAnimalSpeciesCounts(farmId),
        supabaseAnimalGroupRepository.getAnimalGroupSpeciesCounts(farmId),
      ]);
      setSpecies(speciesList);
      setSpeciesCounts(countResponse.data);
      setGroupSpeciesCounts(groupCountResponse.data);
      setTotalAnimalCount(countResponse.total_animal_count);
      setTotalAnimalGroupCount(groupCountResponse.total_animal_group_count);
      setStatus("ready");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unexpected error while loading animals.");
      setStatus("error");
    }
  }, [farmId]);
  useEffect(() => { void load(); }, [load]);
  return (
    <>
      <DesignAnimalsPage
        speciesCounts={status === "ready" ? speciesCounts : []}
        groupSpeciesCounts={status === "ready" ? groupSpeciesCounts : []}
        totalAnimalCount={status === "ready" ? totalAnimalCount : 0}
        totalAnimalGroupCount={status === "ready" ? totalAnimalGroupCount : 0}
        species={species}
        onAddAnimal={() => setAddOpen(true)}
        onSelectSpecies={(speciesId, speciesName) =>
          navigate(
            `/farms/${farmId}/livestock/animals/${encodeURIComponent(speciesId)}?name=${encodeURIComponent(speciesName)}`,
          )
        }
      >
        {status === "loading" && (
          <Stack direction="row" spacing={2} alignItems="center" role="status">
            <CircularProgress size={20} />
            <Typography>Loading animals…</Typography>
          </Stack>
        )}
        {status === "error" && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void load()}
              >
                Try again
              </Button>
            }
          >
            {loadError ? `We couldn't load the animals: ${loadError}` : "We couldn't load the animals for your account."}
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
