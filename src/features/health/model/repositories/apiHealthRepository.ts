import { apiClient } from "../../../../app/providers/clients/api_client";
import { HealthEndpoints } from "../../../../app/providers/endpoints/health_endpoints";
import type {
  CreateVaccinationSchedulePayload,
  HealthRepository,
  UpdateVaccinationScheduleStatusPayload,
} from "./HealthRepository";

export const apiHealthRepository: HealthRepository = {
  listVaccines: () => apiClient.get(HealthEndpoints.listVaccines),
  getVaccineById: (id) => apiClient.get(HealthEndpoints.getVaccineById(id)),
  listSymptoms: (speciesId, page, pageSize) =>
    apiClient.get(HealthEndpoints.listSymptoms(speciesId, page, pageSize)),
  getSymptomById: (id) => apiClient.get(HealthEndpoints.getSymptomById(id)),
  listMedicines: (search, page, pageSize) =>
    apiClient.get(HealthEndpoints.listMedicines(search, page, pageSize)),
  getMedicineById: (id) => apiClient.get(HealthEndpoints.getMedicineById(id)),
  listObservations: (farmId, speciesId) =>
    apiClient.get(HealthEndpoints.listObservations(farmId, speciesId)),
  listVaccinationSchedules: (farmId) =>
    apiClient.get(HealthEndpoints.listVaccinationSchedules(farmId)),
  createVaccinationSchedule: (farmId, payload: CreateVaccinationSchedulePayload) =>
    apiClient.post(HealthEndpoints.createVaccinationSchedule(farmId), payload),
  updateVaccinationScheduleStatus: (
    farmId,
    scheduleId,
    payload: UpdateVaccinationScheduleStatusPayload,
  ) =>
    apiClient.post(
      HealthEndpoints.updateVaccinationScheduleStatus(farmId, scheduleId),
      payload,
    ),
};
