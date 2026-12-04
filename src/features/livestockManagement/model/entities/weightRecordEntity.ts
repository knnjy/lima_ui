import type { PageMetaApi } from "../../../../shared/model/PageMetaApi";


// WEIGHT RECORD TARGET
export interface WeightRecordTarget {
  animal_id?: string | null;
  animal_group_id?: string | null;
}


// WEIGHT RECORD QUERY
export interface WeightRecordQuery extends WeightRecordTarget {}

// WEIGHT RECORD CREATE
export interface WeightRecordCreate extends WeightRecordTarget {
  weight_kg: number;
  weighed_on?: string | null;
  head_count_sampled?: number | null;
  remarks?: string | null;
}

// WEIGHT RECORD RESPONSE
export interface WeightRecordResponse {
  weight_id: string;
  animal_id: string | null;
  animal_group_id: string | null;
  weight_kg: number;
  weighed_on: string;
  head_count_sampled: number | null;
  recorded_by_membership_id: string;
  remarks: string | null;
  created_at: string;
}

// WEIGHT RECORD LIST RESPONSE
export interface WeightRecordListResponse {
  data: WeightRecordResponse[];
  meta: PageMetaApi;
}