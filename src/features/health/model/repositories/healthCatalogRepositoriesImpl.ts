import type { HealthCatalogRepository } from "./healthCatalogRepositories";
import { apiClient } from "../../../../app/providers/clients/api_client";
import { HealthCatalogEndpoint } from "../../../../app/providers/endpoints/health/healthCatalogEndpoints";
import type {
  MedicineCatalogListResponse,
  MedicineCatalogResponse,
  SymptomCatalogListResponse,
  SymptomCatalogResponse,
  VaccineCatalogListResponse,
  VaccineCatalogResponse,
} from "../entities/HealthCatalog";

export const healthCatalogRepositoriesImpl: HealthCatalogRepository = {
  getSymptoms: () =>
    apiClient.get<SymptomCatalogListResponse>(
      HealthCatalogEndpoint.SYMPTOMS,
    ),
  getSymptom: (symptomId) =>
    apiClient.get<SymptomCatalogResponse>(
      HealthCatalogEndpoint.SYMPTOM(symptomId),
    ),
  getVaccines: () =>
    apiClient.get<VaccineCatalogListResponse>(
      HealthCatalogEndpoint.VACCINES,
    ),
  getVaccine: (vaccineId) =>
    apiClient.get<VaccineCatalogResponse>(
      HealthCatalogEndpoint.VACCINE(vaccineId),
    ),
  getMedicines: () =>
    apiClient.get<MedicineCatalogListResponse>(
      HealthCatalogEndpoint.MEDICINES,
    ),
  getMedicine: (medicineId) =>
    apiClient.get<MedicineCatalogResponse>(
      HealthCatalogEndpoint.MEDICINE(medicineId),
    ),
};