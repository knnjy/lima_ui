export class HealthEndpoints {
  static readonly listVaccines = "/me/health/vaccines";
  static getVaccineById = (id: string) => `/me/health/vaccines/${id}`;

  static listSymptoms = (speciesId: string | number, page = 1, pageSize = 20) =>
    `/me/health/symptoms?${new URLSearchParams({
      species_id: String(speciesId),
      page: String(page),
      page_size: String(pageSize),
    })}`;
  static getSymptomById = (id: string) => `/me/health/symptoms/${id}`;

  static listMedicines = (search = "", page = 1, pageSize = 10) =>
    `/me/health/medicines?${new URLSearchParams({
      search,
      page: String(page),
      page_size: String(pageSize),
    })}`;
  static getMedicineById = (id: string) => `/me/health/medicines/${id}`;

  static listObservations = (farmId: string, page = 1, pageSize = 10) =>
    `/me/health/observations/farms/${encodeURIComponent(farmId)}?${new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    })}`;
  static getObservationById = (farmId: string, observationId: string) =>
    `/me/health/observations/farms/${encodeURIComponent(farmId)}/${encodeURIComponent(observationId)}`;

  static listVaccinationSchedules = (farmId: string) =>
    `/me/health/vaccination-schedules/farms/${encodeURIComponent(farmId)}`;
  static createVaccinationSchedule = (farmId: string) =>
    HealthEndpoints.listVaccinationSchedules(farmId);
  static updateVaccinationScheduleStatus = (farmId: string, scheduleId: string) =>
    `${HealthEndpoints.listVaccinationSchedules(farmId)}/${encodeURIComponent(scheduleId)}/status`;
}
