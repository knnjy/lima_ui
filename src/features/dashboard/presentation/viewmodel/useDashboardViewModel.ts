import { useCallback, useEffect, useRef, useState } from "react";
import { speciesNameForId } from "../../../livestockManagement/animal/model/entities/Species";
import { supabaseAnimalRepository } from "../../../livestockManagement/animal/model/repositories/supabaseAnimalRepository";
import { supabaseSpeciesRepository } from "../../../livestockManagement/animal/model/repositories/supabaseSpeciesRepository";
import type { HealthObservationApiRecord } from "../../../health/model/entities/HealthObservation";
import { apiHealthRepository } from "../../../health/model/repositories/HealthRepositoryImpl";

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

interface ApiRecord {
  [key: string]: unknown;
}

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(record: ApiRecord, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
}

function readScheduleRecords(response: unknown): ApiRecord[] {
  if (Array.isArray(response)) return response.filter(isRecord);
  if (!isRecord(response)) return [];

  for (const key of ["data", "schedules", "vaccination_schedules", "items", "results"]) {
    const value = response[key];
    if (Array.isArray(value)) return value.filter(isRecord);
    if (isRecord(value)) {
      const nested = readScheduleRecords(value);
      if (nested.length > 0) return nested;
    }
  }

  return [];
}

function normalizeReminders(response: unknown): DashboardReminder[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return readScheduleRecords(response)
    .map((record, index) => {
      const status = readText(record, "status")?.toLowerCase();
      if (status === "done" || status === "completed" || status === "cancelled") {
        return null;
      }

      const dueDate = readText(record, "due_date");
      const parsedDate = dueDate ? new Date(`${dueDate.slice(0, 10)}T00:00:00`) : null;
      const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
      const vaccine = isRecord(record.vaccine) ? record.vaccine : {};
      const animalName = readText(
        record,
        "animal_name",
        "animal_identifier_number",
        "animal_identifier",
      );
      const vaccineName =
        readText(record, "vaccine_name", "treatment_name") ??
        readText(vaccine, "vaccine_name", "name");
      const day = validDate
        ? new Intl.DateTimeFormat("en", { day: "2-digit" }).format(validDate)
        : "—";
      const month = validDate
        ? new Intl.DateTimeFormat("en", { month: "short" }).format(validDate).toUpperCase()
        : "";

      let statusLabel = "Date not set";
      let overdue = false;
      if (validDate) {
        const dueDay = new Date(validDate);
        dueDay.setHours(0, 0, 0, 0);
        const dayDifference = dueDay.getTime() - today.getTime();
        statusLabel =
          dayDifference < 0
            ? "Overdue"
            : dayDifference === 0
              ? "Due today"
              : "Upcoming";
        overdue = dayDifference < 0;
      }

      return {
        id:
          readText(record, "vaccination_schedule_id", "schedule_id", "id") ??
          `${dueDate ?? "schedule"}-${index}`,
        sortDate: validDate ? validDate.toISOString().slice(0, 10) : null,
        day,
        month,
        title: vaccineName ?? "Vaccination schedule",
        detail: animalName ?? "",
        statusLabel,
        overdue,
      };
    })
    .filter((reminder): reminder is DashboardReminder => reminder !== null)
    .sort((left, right) => {
      if (!left.sortDate) return 1;
      if (!right.sortDate) return -1;
      return left.sortDate.localeCompare(right.sortDate);
    });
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
  const [observationCount, setObservationCount] = useState<number | null>(null);
  const [activeObservations, setActiveObservations] = useState<HealthObservationApiRecord[]>([]);
  const [reminders, setReminders] = useState<DashboardReminder[] | null>(null);
  const requestSequence = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestSequence.current;
    setLoading(true);
    setLoadErrors([]);
    setTotalAnimalCount(null);
    setAnimalGroups([]);
    setObservationCount(null);
    setActiveObservations([]);
    setReminders(null);

    const [animalResult, observationResult, scheduleResult] = await Promise.allSettled([
      Promise.all([
        supabaseAnimalRepository.getAnimalSpeciesCounts(farmId),
        supabaseSpeciesRepository.getSpecies(),
      ]),
      apiHealthRepository.listObservations(farmId, 1, 50),
      apiHealthRepository.listVaccinationSchedules(farmId),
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

    if (observationResult.status === "fulfilled") {
      setObservationCount(observationResult.value.meta.total);
      setActiveObservations(
        observationResult.value.data.filter(
          (observation) => observation.status.toLowerCase() === "active",
        ),
      );
    } else {
      errors.push(errorMessage("Health observations", observationResult.reason));
    }

    if (scheduleResult.status === "fulfilled") {
      setReminders(normalizeReminders(scheduleResult.value));
    } else {
      errors.push(errorMessage("Care schedule", scheduleResult.reason));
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
    observationCount,
    activeObservations,
    reminders,
    retry: load,
  };
}

export type DashboardViewModel = ReturnType<typeof useDashboardViewModel>;
