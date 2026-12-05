import { apiClient } from "../../../../app/providers/clients/api_client";
import HealthObservationEndpoint from "../../../../app/providers/endpoints/health/healthObservationCatalog";
import type {
  HealthObservationDetailApiResponse,
  HealthObservationListApiResponse,
  HealthObservationResponse,
} from "../entities/HealthObservation";
import type { HealthObservationRepository } from "./healthObservationRepositories";

export const healthObservationRepositoriesImpl: HealthObservationRepository = {
  listByFarm: (farmId, page, pageSize) =>
    apiClient.get<HealthObservationListApiResponse>(
      HealthObservationEndpoint.FARM_OBSERVATIONS(farmId, page, pageSize),
    ),
  getDetail: (farmId, observationId) =>
    apiClient.get<HealthObservationDetailApiResponse>(
      HealthObservationEndpoint.OBSERVATION_DETAIL(farmId, observationId),
    ),
  createObservation: (farmId, payload) =>
    apiClient.post<HealthObservationResponse>(
      HealthObservationEndpoint.FARM_OBSERVATIONS(farmId),
      payload,
    ),
  updateObservationStatus: (farmId, observationId, payload) =>
    apiClient.patch<HealthObservationResponse>(
      HealthObservationEndpoint.OBSERVATION_STATUS(farmId, observationId),
      payload,
    ),
};
