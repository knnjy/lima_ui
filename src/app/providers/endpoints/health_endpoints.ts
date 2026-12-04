export class HealthEndpoints {
  static listVaccinationSchedules = (farmId: string) =>
    `/me/health/vaccination-schedules/farms/${encodeURIComponent(farmId)}`;
  static createVaccinationSchedule = (farmId: string) =>
    HealthEndpoints.listVaccinationSchedules(farmId);
  static updateVaccinationScheduleStatus = (farmId: string, scheduleId: string) =>
    `${HealthEndpoints.listVaccinationSchedules(farmId)}/${encodeURIComponent(scheduleId)}/status`;
}
