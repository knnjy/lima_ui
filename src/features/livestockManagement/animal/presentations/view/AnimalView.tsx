import { Alert, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";
import { readAnimalList, type AnimalRecord } from "../../model/entities/Animal";
import { EmptyAnimalState } from "../components/EmptyAnimalState";
import { CreateAnimalDialog } from "../components/CreateAnimalDialog";
import { DesignAnimalsPage } from "./DesignAnimalsPage";
import { supabaseSpeciesRepository } from "../../model/repositories/supabaseSpeciesRepository";
import type { SpeciesRecord } from "../../model/entities/Species";

export function AnimalView() {
  const { farmId = "" } = useParams();
  const navigate = useNavigate();
  const [animals, setAnimals] = useState<AnimalRecord[]>([]);
  const [species, setSpecies] = useState<SpeciesRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [addOpen, setAddOpen] = useState(false);
  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const result: unknown = await supabaseAnimalRepository.getMyAnimals(
        farmId,
        1,
        10,
      );
      setAnimals(readAnimalList(result));
      try {
        setSpecies(await supabaseSpeciesRepository.getSpecies());
      } catch {
        setSpecies([]);
      }
      setStatus("ready");
    } catch {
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
            We couldn't load the animals for your account.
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
