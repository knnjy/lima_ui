import type { PageMetaApi } from "../../../../../shared/model/PageMetaApi";
import type { AnimalVaccinationRecord } from "../../../animal/model/entities/Animal";

export interface CreateAnimalGroupPayload {
  farm_id: string;
  species_id: number;
  breed_id: number | null;
  group_name: string;
  sex: string;
  date_established: string;
  initial_head_count: number;
  current_head_count: number;
  status: string;
  remarks: string;
}

export interface UpdateAnimalGroupPayload {
  group_name?: string;
  current_head_count?: number;
  status?: string;
  remarks?: string;
}

export interface AnimalGroupCatalogItem {
  animal_group_id: string;
  group_name: string;
  species_id?: number | null;
}

export interface AnimalGroupCatalogResponse {
  data: AnimalGroupCatalogItem[];
}

// The Postman collection has no response samples; leave record fields open
// until the backend response contract is available.
export type AnimalGroupRecord = Record<string, unknown>;

export interface AnimalGroupListApiResponse {
  data: AnimalGroupRecord[];
  meta: PageMetaApi;
}

export interface AnimalGroupLifecycleEvent extends Record<string, unknown> {
  lifecycle_event_id?: string;
  event_type?: string;
  event_date?: string;
  created_at?: string;
  head_count_affected?: number | null;
  signed_change?: number | null;
  head_count_after?: number | null;
  animal_id?: string | null;
  animal_identifier?: string | null;
  animal_name?: string | null;
  recorded_by_membership_id?: string | null;
  remarks?: string | null;
}

export interface AnimalGroupDetailApiResponse {
  data: AnimalGroupRecord;
  vaccinations: AnimalVaccinationRecord[];
  history: AnimalGroupLifecycleEvent[];
  history_total: number;
}

export interface AnimalGroupSpeciesCount {
  species_id: number | string;
  animal_count: number;
  animal_group_count: number;
}

export interface AnimalGroupSpeciesCountsApiResponse {
  data: AnimalGroupSpeciesCount[];
  total_animal_count: number;
  total_animal_group_count: number;
}

export type AnimalGroupApiResponse = AnimalGroupRecord;
