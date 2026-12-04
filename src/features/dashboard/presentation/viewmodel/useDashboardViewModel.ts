import { useCallback, useEffect, useRef, useState } from "react";
import { speciesNameForId } from "../../../livestockManagement/animal/model/entities/Species";
import { supabaseAnimalRepository } from "../../../livestockManagement/animal/model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../../livestockManagement/animal/model/repositories/supabaseSpeciesRepository";

export interface DashboardAnimalGroup {
  name: string;
  count: number;
}

export interface DashboardReminder {
  id: string;
  sortDate: string | null;
  day: string;
  month: string;
  title: string;
  detail: string;
  statusLabel: string;
  overdue: boolean;
}

function errorMessage(label: string, error: unknown): string {
  const detail = error instanceof Error ? error.message : "Unexpected error.";
  return `${label}: ${detail}`;
}

export function useDashboardViewModel(farmId: string) {
  const [loading, setLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [totalAnimalCount, setTotalAnimalCount] = useState<number | null>(null);
  const [animalGroups, setAnimalGroups] = useState<DashboardAnimalGroup[]>([]);
  const [reminders] = useState<DashboardReminder[] | null>(null);
  const requestSequence = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestSequence.current;
    setLoading(true);
    setLoadErrors([]);
    setTotalAnimalCount(null);
    setAnimalGroups([]);

    const [animalResult] = await Promise.allSettled([
      Promise.all([
        supabaseAnimalRepository.getAnimalSpeciesCounts(farmId),
        supabaseSpeciesRepository.getSpecies(),
      ]),
    ]);

    if (currentRequest !== requestSequence.current) return;

    const errors: string[] = [];

    if (animalResult.status === "fulfilled") {
      const [counts, species] = animalResult.value;
      setTotalAnimalCount(counts.total_animal_count);
      setAnimalGroups(
        counts.data
          .filter((item) => item.animal_count > 0)
          .map((item) => ({
            name:
              speciesNameForId(species, item.species_id) ??
              `Species ${item.species_id}`,
            count: item.animal_count,
          })),
      );
    } else {
      errors.push(errorMessage("Animal counts", animalResult.reason));
    }

    setLoadErrors(errors);
    setLoading(false);
  }, [farmId]);

  useEffect(() => {
    void load();
    return () => {
      requestSequence.current += 1;
    };
  }, [load]);

  return {
    loading,
    loadErrors,
    totalAnimalCount,
    animalGroups,
    observationCount: null,
    activeObservations: [],
    reminders,
    retry: load,
  };
}

export type DashboardViewModel = ReturnType<typeof useDashboardViewModel>;
