import type {
  VaccinationScheduleCreate,
  VaccinationScheduleListResponse,
  VaccinationScheduleResponse,
  VaccinationScheduleStatusUpdate,
  VaccinationScheduleStatusUpdateResponse,
} from "../entities/vaccinationScheduleDTO";

export interface VaccinationRepository {
  listSchedules(farmId: string): Promise<VaccinationScheduleListResponse>;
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
