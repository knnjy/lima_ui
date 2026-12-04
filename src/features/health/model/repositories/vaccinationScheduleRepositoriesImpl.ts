import { apiClient } from "../../../../app/providers/clients/api_client";
import type {
  VaccinationScheduleCreate,
  VaccinationRecordCreate,
  VaccinationRecordListResponse,
  VaccinationRecordResponse,
  VaccinationScheduleListResponse,
  VaccinationScheduleResponse,
  VaccinationScheduleStatusUpdate,
  VaccinationScheduleStatusUpdateResponse,
} from "../entities/vaccinationScheduleDTO";
import type { VaccinationRepository } from "./vaccinationScheduleRepositories";
import VaccinationEndpoint from "../../../../app/providers/endpoints/health/vaccinataionEndpoints";

export const vaccinationScheduleRepositoriesImpl: VaccinationRepository = {
  listSchedules: (farmId: string) =>
    apiClient.get<VaccinationScheduleListResponse>(
      VaccinationEndpoint.FARM_SCHEDULES(farmId),
    ),
  listRecords: (farmId: string) =>
    apiClient.get<VaccinationRecordListResponse>(
      VaccinationEndpoint.FARM_RECORDS(farmId),
    ),
  createRecord: (farmId: string, payload: VaccinationRecordCreate) =>
    apiClient.post<VaccinationRecordResponse>(
      VaccinationEndpoint.FARM_RECORDS(farmId),
      payload,
    ),
  createSchedule: (farmId, payload: VaccinationScheduleCreate) =>
    apiClient.post<VaccinationScheduleResponse>(
      VaccinationEndpoint.FARM_SCHEDULES(farmId),
      payload,
    ),
  updateScheduleStatus: (
    farmId,
    scheduleId,
    payload: VaccinationScheduleStatusUpdate,
  ) =>
    apiClient.post<VaccinationScheduleStatusUpdateResponse>(
      VaccinationEndpoint.UPDATE_SCHEDULE_STATUS(farmId, scheduleId),
      payload,
    ),
}