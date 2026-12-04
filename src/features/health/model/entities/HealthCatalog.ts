import type { PageMetaApi } from "../../../../shared/model/PageMetaApi";

export interface SymptomSpeciesResponse {
  symptom_species_id: string;
  species_id: number;
  is_serious: boolean;
  is_reportable: boolean;
  updated_at: string;
}

export interface SymptomCatalogResponse {
  symptom_id: string;
  name: string;
  name_english: string;
  name_filipino: string | null;
  description: string | null;
  updated_at: string;
  species: SymptomSpeciesResponse[];
}

export interface SymptomCatalogListResponse {
  data: SymptomCatalogResponse[];
  meta: PageMetaApi;
}

export interface VaccineCatalogResponse {
  vaccine_id: string;
  name: string;
  name_filipino: string | null;
  species_id: number | null;
  description: string | null;
  updated_at: string;
}

export interface VaccineCatalogListResponse {
  data: VaccineCatalogResponse[];
  meta: PageMetaApi;
}

export interface MedicineCatalogResponse {
  medicine_id: string;
  name: string;
  name_filipino: string | null;
  default_withdrawal_days: number | null;
  description: string | null;
  updated_at: string;
}

export interface MedicineCatalogListResponse {
  data: MedicineCatalogResponse[];
  meta: PageMetaApi;
}