import type { PageMetaApi } from "../../../../shared/model/PageMetaApi";


export type HealthObservationSeverity =
  | "mild"
  | "moderate"
  | "severe";

export type HealthObservationStatus =
  | "active"
  | "recovering"
  | "resolved"
  | "died";

export interface HealthObservationStatusUpdate {
  status: HealthObservationStatus;
}

export interface HealthObservationSymptomCreate {
  symptom_id: string;
  notes?: string | null;
}

export interface HealthObservationCreate {
  animal_id?: string | null;
  animal_group_id?: string | null;
  severity?: HealthObservationSeverity;
  notes?: string | null;
  affected_count?: number;
  symptom_start_date?: string | null;
  observed_at?: string | null;
  symptoms?: HealthObservationSymptomCreate[];
}

export interface HealthObservationResponse {
  observation_id: string;
  farm_id: string;
  animal_id: string | null;
  animal_group_id: string | null;
  recorded_by: string;
  severity: HealthObservationSeverity;
  status: HealthObservationStatus;
  resolved_at: string | null;
  notes: string | null;
  affected_count: number;
  symptom_start_date: string | null;
  observed_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface HealthObservationSymptomResponse {
  symptom_id: string;
  name: string;
  name_english: string;
  name_filipino: string | null;
  notes: string | null;
}

export interface HealthObservationDetailResponse
  extends HealthObservationResponse {
  recorded_by_name: string | null;
  animal_name: string | null;
  animal_identifier_number: string | null;
  animal_group_name: string | null;
  symptoms: HealthObservationSymptomResponse[];
}

export interface HealthObservationListResponse {
  data: HealthObservationResponse[];
  meta: PageMetaApi;
}

// Backward-compatible API names used by existing health screens.
export type ObservationSeverity = "Mild" | "Moderate" | "Severe";
export type ObservationTargetType = "Individual animal" | "Animal group";

export interface HealthObservationApiRecord extends HealthObservationResponse {
  animal_name?: string | null;
  animal_identifier_number?: string | null;
  animal_group_name?: string | null;
  recorded_by_name?: string | null;
  symptoms?: HealthObservationSymptomResponse[];
  [key: string]: unknown;
}

export interface HealthObservationListApiResponse {
  data: HealthObservationApiRecord[];
  meta: PageMetaApi;
}

export interface HealthObservationDetailApiResponse
  extends HealthObservationDetailResponse {
  [key: string]: unknown;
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