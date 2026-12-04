import { apiClient } from "../../../../app/providers/clients/api_client";
import WeightRecordEndpoint from "../../../../app/providers/endpoints/weightRecordEndpoints";
import type {
  WeightRecordCreate,
  WeightRecordListResponse,
  WeightRecordQuery,
  WeightRecordResponse,
} from "../entities/weightRecordEntity";
import type { WeightRecordRepository } from "./weightRecordRepositories";

export const weightRecordRepositoriesImpl: WeightRecordRepository = {
  listRecords: (payload: WeightRecordQuery, page?: number, pageSize?: number) =>
    apiClient.post<WeightRecordListResponse>(
      WeightRecordEndpoint.LIST_RECORDS(page, pageSize),
      payload,
    ),
  createRecord: (payload: WeightRecordCreate) =>
    apiClient.post<WeightRecordResponse>(
      WeightRecordEndpoint.CREATE_RECORD,
      payload,
    ),
};
