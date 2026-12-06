import type { PageMetaApi } from "../../../../../shared/model/PageMetaApi";

export interface CreateAnimalPayload {
  farm_id: string;
  species_id: number;
  breed_id: number | null;
  animal_group_id: string | null;
  identifier_number: string;
  name: string;
  sex: string;
  birth_date: string;
  current_status: string;
  remarks: string | null;
}

export interface UpdateAnimalPayload {
  species_id?: number;
  breed_id?: number | null;
  animal_group_id?: string | null;
  identifier_number?: string;
  name?: string;
  sex?: string;
  birth_date?: string;
  current_status?: string;
  remarks?: string;
}

// The collection does not include saved response examples, so keep returned
// records open while documenting the fields sent by the create request.
export interface AnimalRecord extends Record<string, unknown> {
  animal_id?: string;
  species_id?: number | string | null;
  species_name?: string | null;
  breed_id?: number | string | null;
  animal_group_id?: string | null;
  identifier_number?: string | null;
  name?: string | null;
  sex?: string | null;
  birth_date?: string | null;
  current_status?: string | null;
  remarks?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface AnimalCatalogItem {
  animal_id: string;
  identifier_number: string | null;
  name: string | null;
  species_id: number | null;
}

export interface AnimalCatalogResponse {
  data: AnimalCatalogItem[];
}

export interface AnimalListApiResponse {
  data: AnimalRecord[];
  meta: PageMetaApi;
}

export interface AnimalSpeciesCount {
  species_id: number | string;
  animal_count: number;
}

export interface AnimalSpeciesCountsApiResponse {
  data: AnimalSpeciesCount[];
  total_animal_count: number;
}

export interface AnimalLifecycleEvent extends Record<string, unknown> {
  lifecycle_event_id?: string;
  event_type?: string;
  event_date?: string;
  created_at?: string;
  animal_id?: string;
  animal_identifier?: string | null;
  animal_name?: string | null;
  recorded_by_membership_id?: string;
  remarks?: string | null;
}

export interface AnimalVaccinationRecord {
  vaccination_id: string;
  schedule_id: string | null;
  created_by: string;
  vaccine_id: string;
  vaccinator: string | null;
  dosage_given: string | null;
  outcome: string | null;
  vaccinated_on: string;
  remarks: string | null;
}

export function mergeVaccinationRecords(
  ...recordSets: readonly AnimalVaccinationRecord[][]
): AnimalVaccinationRecord[] {
  const records = new Map<string, AnimalVaccinationRecord>();
  for (const recordSet of recordSets) {
    for (const record of recordSet) {
      records.set(record.vaccination_id, record);
    }
  }
  return [...records.values()];
}

export interface CreateAnimalLifecycleEventPayload {
  event_type: string;
  event_date: string;
  remarks: string;
}

export interface AnimalDetailApiResponse {
  farm_name?: string;
  data: AnimalRecord;
  vaccinations?: AnimalVaccinationRecord[] | null;
  history?: AnimalLifecycleEvent[] | null;
}

export type AnimalApiResponse = AnimalRecord;

function isAnimalRecord(value: unknown): value is AnimalRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readAnimalList(response: unknown): AnimalRecord[] {
  if (Array.isArray(response)) return response.filter(isAnimalRecord);
  if (!isAnimalRecord(response)) return [];

  for (const key of ["data", "animals", "items"]) {
    const value = response[key];
    if (Array.isArray(value)) return value.filter(isAnimalRecord);
  }

  return [];
}
