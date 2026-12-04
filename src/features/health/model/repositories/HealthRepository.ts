import type {
  HealthObservationCreate,
  HealthObservationDetailApiResponse,
  HealthObservationDetailResponse,
  HealthObservationListApiResponse,
  HealthObservationListResponse,
  HealthObservationResponse,
} from "../entities/HealthObservation";

export interface CreateVaccinationSchedulePayload {
  animal_id: string;
  vaccine_id: string;
  dosage: string;
  due_date: string;
  interval_days: number | null;
  remarks: string | null;
}

export interface UpdateVaccinationScheduleStatusPayload {
  status: string;
  vaccinated_on?: string;
  vaccinator?: string;
  outcome?: string;
  remarks?: string;
}

export interface HealthObservationRepository {
  createObservation(
    farmId: string,
    payload: HealthObservationCreate
  ): Promise<HealthObservationResponse>;

  listByFarm(
    farmId: string
  ): Promise<HealthObservationListResponse>;

  getDetail(
    farmId: string,
    observationId: string
  ): Promise<HealthObservationDetailResponse>;
}

export interface HealthRepository extends HealthObservationRepository {
  listVaccines(): Promise<unknown>;
  getVaccineById(id: string): Promise<unknown>;
  listSymptoms(
    speciesId: string | number,
    page?: number,
    pageSize?: number,
  ): Promise<unknown>;
  getSymptomById(id: string): Promise<unknown>;
  listMedicines(
    search?: string,
    page?: number,
    pageSize?: number,
  ): Promise<unknown>;
  getMedicineById(id: string): Promise<unknown>;
  listObservations(
    farmId: string,
    page?: number,
    pageSize?: number,
  ): Promise<HealthObservationListApiResponse>;
  getObservationById(
    farmId: string,
    observationId: string,
  ): Promise<HealthObservationDetailApiResponse>;
  listVaccinationSchedules(farmId: string): Promise<unknown>;
  createVaccinationSchedule(
    farmId: string,
    payload: CreateVaccinationSchedulePayload,
  ): Promise<unknown>;
  updateVaccinationScheduleStatus(
    farmId: string,
    scheduleId: string,
    payload: UpdateVaccinationScheduleStatusPayload,
  ): Promise<unknown>;
}