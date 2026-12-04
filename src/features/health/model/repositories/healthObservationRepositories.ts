import type {
  HealthObservationCreate,
  HealthObservationDetailApiResponse,
  HealthObservationListApiResponse,
  HealthObservationResponse,
} from "../entities/HealthObservation";

export interface HealthObservationRepository {
  listByFarm(
    farmId: string,
    page?: number,
    pageSize?: number,
  ): Promise<HealthObservationListApiResponse>;
  getDetail(
    farmId: string,
    observationId: string,
  ): Promise<HealthObservationDetailApiResponse>;
  createObservation(
    farmId: string,
    payload: HealthObservationCreate,
  ): Promise<HealthObservationResponse>;
}
