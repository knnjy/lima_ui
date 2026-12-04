import type{
  SymptomCatalogListResponse,
  SymptomCatalogResponse,
  VaccineCatalogListResponse,
  VaccineCatalogResponse,
  MedicineCatalogListResponse,
  MedicineCatalogResponse,
} from '../entities/HealthCatalog';


export interface HealthCatalogRepository {
  // SYMPTOMS
  getSymptoms(): Promise<SymptomCatalogListResponse>;
  getSymptom(symptomId: string): Promise<SymptomCatalogResponse>;

  // VACCINES
  getVaccines(): Promise<VaccineCatalogListResponse>;
  getVaccine(vaccineId: string): Promise<VaccineCatalogResponse>;

  // MEDICINES
  getMedicines(): Promise<MedicineCatalogListResponse>;
  getMedicine(medicineId: string): Promise<MedicineCatalogResponse>;
}