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

export interface VaccinationRepository {
  listSchedules(farmId: string): Promise<VaccinationScheduleListResponse>;
  listRecords(farmId: string): Promise<VaccinationRecordListResponse>;
  listAllRecords(farmId: string): Promise<VaccinationRecordResponse[]>;
  createRecord(
    farmId: string,
    payload: VaccinationRecordCreate,
  ): Promise<VaccinationRecordResponse>;
  createSchedule(
    farmId: string,
    payload: VaccinationScheduleCreate,
  ): Promise<VaccinationScheduleResponse>;
  updateScheduleStatus(
    farmId: string,
    scheduleId: string,
    payload: VaccinationScheduleStatusUpdate,
  ): Promise<VaccinationScheduleStatusUpdateResponse>;
}
