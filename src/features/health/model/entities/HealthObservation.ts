export type ObservationTargetType = "Individual animal" | "Animal group";

export type ObservationSeverity = "Mild" | "Moderate" | "Severe";

import type { PageMetaApi } from "../../../../shared/model/PageMetaApi";

export interface HealthObservationApiRecord {
  observation_id: string;
  farm_id: string;
  animal_id: string | null;
  animal_group_id: string | null;
  animal_name?: string | null;
  animal_identifier_number?: string | null;
  animal_group_name?: string | null;
  recorded_by: string;
  recorded_by_name?: string | null;
  severity: "mild" | "moderate" | "severe";
  status: "active" | "resolved";
  resolved_at: string | null;
  notes: string | null;
  affected_count: number;
  symptom_start_date: string;
  observed_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  [key: string]: unknown;
}

export interface HealthObservationListApiResponse {
  data: HealthObservationApiRecord[];
  meta: PageMetaApi;
}

export interface HealthObservationSymptomApiRecord {
  symptom_id: string;
  name: string;
  name_english?: string | null;
  name_filipino?: string | null;
  notes?: string | null;
}

export interface HealthObservationDetailApiResponse extends HealthObservationApiRecord {
  symptoms?: HealthObservationSymptomApiRecord[];
}

export interface HealthObservation {
  id: string;
  targetType: ObservationTargetType;
  target: string;
  symptom: string;
  severity: ObservationSeverity | "—";
  affected: string;
  observedAt: string;
  symptomStart: string;
  notes: string;
  species: string;
  recordedBy: string;
  description: string;
  serious: boolean | null;
  reportable: boolean | null;
}
