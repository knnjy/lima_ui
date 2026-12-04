import type { PageMetaApi } from "../../../../shared/model/PageMetaApi";

export type VaccinationScheduleStatus =
  | "pending"
  | "done"
  | "skipped";

// ==========================================
// VACCINATION SCHEDULE CREATE
// ==========================================

export interface VaccinationScheduleCreate {
  animal_id?: string | null;
  animal_group_id?: string | null;
  vaccine_id: string;
  dosage?: string | null;
  due_date: string;
  interval_days?: number | null;
  remarks?: string | null;
}

// ==========================================
// VACCINATION SCHEDULE STATUS UPDATE
// ==========================================

export interface VaccinationScheduleStatusUpdate {
  status: VaccinationScheduleStatus;
  head_count_vaccinated?: number | null;
  vaccinated_on?: string | null;
  vaccinator?: string | null;
  outcome?: string | null;
  remarks?: string | null;
}

// ==========================================
// VACCINATION SCHEDULE RESPONSE
// ==========================================

export interface VaccinationScheduleResponse {
  schedule_id: string;
  farm_id: string;
  animal_id: string | null;
  animal_group_id: string | null;
  created_by: string;
  vaccine_id: string;
  dosage: string | null;
  due_date: string;
  interval_days: number | null;
  status: VaccinationScheduleStatus;
  remarks: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// ==========================================
// VACCINATION SCHEDULE LIST RESPONSE
// ==========================================

export interface VaccinationScheduleListResponse {
  data: VaccinationScheduleResponse[];
  meta: PageMetaApi;
}

// ==========================================
// VACCINATION RECORD RESPONSE
// ==========================================

export interface VaccinationRecordResponse {
  vaccination_id: string;
  farm_id: string;
  schedule_id: string | null;
  animal_id: string | null;
  animal_group_id: string | null;
  created_by: string;
  vaccine_id: string;
  vaccinator: string | null;
  dosage_given: string | null;
  outcome: string | null;
  head_count_vaccinated: number;
  vaccinated_on: string;
  remarks: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// ==========================================
// VACCINATION RECORD CREATE
// ==========================================

export interface VaccinationRecordCreate {
  animal_id?: string | null;
  animal_group_id?: string | null;
  schedule_id?: string | null;
  vaccine_id: string;
  vaccinator?: string | null;
  dosage_given?: string | null;
  outcome?: string | null;
  head_count_vaccinated?: number;
  vaccinated_on?: string;
  remarks?: string | null;
}

// ==========================================
// VACCINATION RECORD LIST RESPONSE
// ==========================================

export interface VaccinationRecordListResponse {
  data: VaccinationRecordResponse[];
  meta: PageMetaApi;
}

// ==========================================
// VACCINATION STATUS UPDATE RESPONSE
// ==========================================

export interface VaccinationScheduleStatusUpdateResponse {
  schedule: VaccinationScheduleResponse;
  record: VaccinationRecordResponse | null;
}