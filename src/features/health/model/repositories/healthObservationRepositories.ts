import type {
  HealthObservationCreate,
  HealthObservationDetailApiResponse,
  HealthObservationListApiResponse,
  HealthObservationResponse,
  HealthObservationStatusUpdate,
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
  updateObservationStatus(
    farmId: string,
    observationId: string,
    payload: HealthObservationStatusUpdate,
  ): Promise<HealthObservationResponse>;
}
