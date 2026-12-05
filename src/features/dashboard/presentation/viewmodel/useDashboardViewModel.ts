import { useCallback, useEffect, useRef, useState } from "react";
import { healthCatalogRepositoriesImpl } from "../../../health/model/repositories/healthCatalogRepositoriesImpl";
import { vaccinationScheduleRepositoriesImpl } from "../../../health/model/repositories/vaccinationScheduleRepositoriesImpl";
import { speciesNameForId } from "../../../livestockManagement/animal/model/entities/Species";
import { supabaseAnimalRepository } from "../../../livestockManagement/animal/model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../../livestockManagement/animal/model/repositories/supabaseSpeciesRepository";

export interface DashboardAnimalGroup {
  speciesId: string;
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

const excludedScheduleStatuses = new Set(["done", "completed", "skipped", "cancelled"]);
const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function errorMessage(label: string, error: unknown): string {
  const detail = error instanceof Error ? error.message : "Unexpected error.";
  return `${label}: ${detail}`;
}

function dateOnlyTimestamp(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? timestamp
    : null;
}

function createDashboardReminders(
  schedules: Awaited<ReturnType<typeof vaccinationScheduleRepositoriesImpl.listSchedules>>["data"],
  vaccineNames: Map<string, string>,
  animalNames: Map<string, string>,
): DashboardReminder[] {
  const now = new Date();
  const todayTimestamp = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  return schedules
    .filter((schedule) => !excludedScheduleStatuses.has(schedule.status.toLowerCase()))
    .map((schedule) => {
      const dueTimestamp = dateOnlyTimestamp(schedule.due_date);
      const dayDifference =
        dueTimestamp === null
          ? null
          : Math.round((dueTimestamp - todayTimestamp) / 86_400_000);
      const dueDate = dueTimestamp === null ? null : new Date(dueTimestamp);
      const animalName = schedule.animal_id
        ? animalNames.get(schedule.animal_id) ?? "Individual animal"
        : schedule.animal_group_id
          ? "Animal group"
          : "All animals";

      return {
        id: schedule.schedule_id,
        sortDate: dueTimestamp === null ? null : schedule.due_date,
        day: dueDate ? String(dueDate.getUTCDate()) : "—",
        month: dueDate ? monthLabels[dueDate.getUTCMonth()] : "",
        title: vaccineNames.get(schedule.vaccine_id) ?? `Vaccine ${schedule.vaccine_id}`,
        detail: animalName,
        statusLabel:
          dayDifference === null
            ? "Date unavailable"
            : dayDifference < 0
              ? `${Math.abs(dayDifference)} day${dayDifference === -1 ? "" : "s"} overdue`
              : dayDifference === 0
                ? "Due today"
                : `Due in ${dayDifference} day${dayDifference === 1 ? "" : "s"}`,
        overdue: dayDifference !== null && dayDifference < 0,
      };
    })
    .sort((left, right) => {
      if (left.sortDate === null) return right.sortDate === null ? 0 : 1;
      if (right.sortDate === null) return -1;
      return left.sortDate.localeCompare(right.sortDate);
    })
    .slice(0, 3);
}

export function useDashboardViewModel(farmId: string) {
  const [loading, setLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [totalAnimalCount, setTotalAnimalCount] = useState<number | null>(null);
  const [animalGroups, setAnimalGroups] = useState<DashboardAnimalGroup[]>([]);
  const [reminders, setReminders] = useState<DashboardReminder[] | null>(null);
  const requestSequence = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestSequence.current;
    setLoading(true);
    setLoadErrors([]);
    setTotalAnimalCount(null);
    setAnimalGroups([]);
    setReminders(null);

    const [
      animalResult,
      scheduleResult,
      vaccineResult,
      animalCatalogResult,
    ] = await Promise.allSettled([
      Promise.all([
        supabaseAnimalRepository.getAnimalSpeciesCounts(farmId),
        supabaseSpeciesRepository.getSpecies(),
      ]),
      vaccinationScheduleRepositoriesImpl.listSchedules(farmId),
      healthCatalogRepositoriesImpl.getVaccines(),
      supabaseAnimalRepository.getAnimalCatalog(farmId),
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
            speciesId: String(item.species_id),
            name:
              speciesNameForId(species, item.species_id) ??
              `Species ${item.species_id}`,
            count: item.animal_count,
          })),
      );
    } else {
      errors.push(errorMessage("Animal counts", animalResult.reason));
    }

    const vaccineNames = new Map<string, string>();
    if (vaccineResult.status === "fulfilled") {
      for (const vaccine of vaccineResult.value.data) {
        vaccineNames.set(vaccine.vaccine_id, vaccine.name);
      }
    } else {
      errors.push(errorMessage("Vaccine catalog", vaccineResult.reason));
    }

    const animalNames = new Map<string, string>();
    if (animalCatalogResult.status === "fulfilled") {
      for (const animal of animalCatalogResult.value) {
        const name = animal.name?.trim() || animal.identifier_number?.trim();
        if (name) animalNames.set(animal.animal_id, name);
      }
    } else {
      errors.push(errorMessage("Animal catalog", animalCatalogResult.reason));
    }

    if (scheduleResult.status === "fulfilled") {
      setReminders(
        createDashboardReminders(
          scheduleResult.value.data,
          vaccineNames,
          animalNames,
        ),
      );
    } else {
      errors.push(errorMessage("Vaccination schedules", scheduleResult.reason));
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
