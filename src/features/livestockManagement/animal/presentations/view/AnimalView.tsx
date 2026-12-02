import { Alert, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import type { AnimalRecord } from "../../model/entities/Animal";
import { EmptyAnimalState } from "../components/EmptyAnimalState";
import { CreateAnimalDialog } from "../components/CreateAnimalDialog";
import { DesignAnimalsPage } from "./DesignAnimalsPage";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";
import type { SpeciesRecord } from "../../model/entities/Species";
import { ApiError } from "../../../../../app/providers/clients/api_client";

export function AnimalView() {
  const { farmId = "" } = useParams();
  const navigate = useNavigate();
  const [animals, setAnimals] = useState<AnimalRecord[]>([]);
  const [species, setSpecies] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const load = useCallback(async () => {
    setStatus("loading");
    setLoadError(null);
    try {
      let speciesList: SpeciesRecord[] = [];
      try {
        speciesList = await supabaseSpeciesRepository.getSpecies();
        setSpecies(speciesList);
      } catch {
        // The animals can still be displayed when the species catalog is unavailable.
        setSpecies([]);
      }
      let allAnimals: AnimalRecord[];
      try {
        allAnimals = await supabaseAnimalRepository.getAllMyAnimals(farmId, 10);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 405 || speciesList.length === 0) throw error;
        const bySpecies = await Promise.all(speciesList.map((item) =>
          supabaseAnimalRepository.getAllMyAnimalsBySpecies(farmId, item.species_id, 10),
        ));
        allAnimals = bySpecies.flat();
      }
      setAnimals(allAnimals);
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
        animals={status === "ready" ? animals : []}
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
        {status === "ready" && animals.length === 0 && (
          <EmptyAnimalState onAddAnimal={() => setAddOpen(true)} />
        )}
      </DesignAnimalsPage>
      <CreateAnimalDialog
        open={addOpen}
        farmId={farmId}
        onClose={() => setAddOpen(false)}
        onCreated={load}
      />
    </>
  );
}
