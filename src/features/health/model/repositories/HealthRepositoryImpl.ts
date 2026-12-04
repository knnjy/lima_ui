import type {
  CreateVaccinationSchedulePayload,
  HealthObservationRepository,
  HealthRepository,
  UpdateVaccinationScheduleStatusPayload,
} from "./HealthRepository";
import { apiClient } from "../../../../app/providers/clients/api_client";
import HealthObservationEndpoint from "../../../../app/providers/endpoints/health/healthObservationCatalog";
import { HealthEndpoints } from "../../../../app/providers/endpoints/health_endpoints";
import { healthCatalogRepositoriesImpl } from "./healthCatalogRepositoriesImpl";
import type {
  HealthObservationDetailResponse,
  HealthObservationListResponse,
  HealthObservationResponse,
} from "../entities/HealthObservation";

export const HealthRepositoryImpl: HealthObservationRepository = {
  createObservation: (farmId, payload) =>
    apiClient.post<HealthObservationResponse>(
      HealthObservationEndpoint.FARM_OBSERVATIONS(farmId),
      payload,
    ),
  listByFarm: (farmId) =>
    apiClient.get<HealthObservationListResponse>(
      HealthObservationEndpoint.FARM_OBSERVATIONS(farmId),
    ),
  getDetail: (farmId, observationId) =>
    apiClient.get<HealthObservationDetailResponse>(
      HealthObservationEndpoint.OBSERVATION_DETAIL(farmId, observationId),
    ),
};

export const apiHealthRepository: HealthRepository = {
  listVaccines: () => healthCatalogRepositoriesImpl.getVaccines(),
  getVaccineById: (id) => healthCatalogRepositoriesImpl.getVaccine(id),
  listSymptoms: () => healthCatalogRepositoriesImpl.getSymptoms(),
  getSymptomById: (id) => healthCatalogRepositoriesImpl.getSymptom(id),
  listMedicines: () => healthCatalogRepositoriesImpl.getMedicines(),
  getMedicineById: (id) => healthCatalogRepositoriesImpl.getMedicine(id),
  createObservation: (farmId, payload) =>
    apiClient.post<HealthObservationResponse>(
      HealthObservationEndpoint.FARM_OBSERVATIONS(farmId),
      payload,
    ),
  listByFarm: (farmId) =>
    apiClient.get<HealthObservationListResponse>(
      HealthObservationEndpoint.FARM_OBSERVATIONS(farmId),
    ),
  getDetail: (farmId, observationId) =>
    apiClient.get<HealthObservationDetailResponse>(
      HealthObservationEndpoint.OBSERVATION_DETAIL(farmId, observationId),
    ),
  listObservations: (farmId, page, pageSize) =>
    apiClient.get(
      HealthObservationEndpoint.FARM_OBSERVATIONS(farmId, page, pageSize),
    ),
  getObservationById: (farmId, observationId) =>
    apiClient.get(
      HealthObservationEndpoint.OBSERVATION_DETAIL(farmId, observationId),
    ),
  listVaccinationSchedules: (farmId) =>
    apiClient.get(HealthEndpoints.listVaccinationSchedules(farmId)),
  createVaccinationSchedule: (
    farmId: string,
    payload: CreateVaccinationSchedulePayload,
  ) =>
    apiClient.post(
      HealthEndpoints.createVaccinationSchedule(farmId),
      payload,
    ),
  updateVaccinationScheduleStatus: (
    farmId: string,
    scheduleId: string,
    payload: UpdateVaccinationScheduleStatusPayload,
  ) =>
    apiClient.post(
      HealthEndpoints.updateVaccinationScheduleStatus(farmId, scheduleId),
      payload,
    ),
};