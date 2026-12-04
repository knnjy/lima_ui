import type {
  WeightRecordCreate,
  WeightRecordListResponse,
  WeightRecordQuery,
  WeightRecordResponse,
} from "../entities/weightRecordEntity";

export interface WeightRecordRepository {
  listRecords(
    payload: WeightRecordQuery,
    page?: number,
    pageSize?: number,
  ): Promise<WeightRecordListResponse>;
  createRecord(payload: WeightRecordCreate): Promise<WeightRecordResponse>;
}
