import type { PageMetaApi } from "../../../../../shared/model/PageMetaApi";

export interface AnimalEntryPayload {
  event_type: string;
  event_date: string;
  remarks: string;
}

export interface CreateAnimalPayload {
  farm_id: string;
  species_id: number;
  breed_id: number | null;
  animal_group_id: string | null;
  identifier_number: string;
  name: string;
  sex: string;
  birth_date: string;
  remarks: string;
  entry: AnimalEntryPayload;
}

export interface UpdateAnimalPayload {
  species_id?: number;
  breed_id?: number | null;
  animal_group_id?: string | null;
  identifier_number?: string;
  name?: string;
  sex?: string;
  birth_date?: string;
  remarks?: string;
}

// The collection does not include saved response examples, so keep returned
// records open while documenting the fields sent by the create request.
export type AnimalRecord = Record<string, unknown>;

export interface AnimalListApiResponse {
  data: AnimalRecord[];
  meta: PageMetaApi;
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
