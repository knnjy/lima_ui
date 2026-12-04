class VaccinationEndpoint {
  private readonly BASE_URL = "/me/health";

  // VACCINATION SCHEDULES
  readonly FARM_SCHEDULES = (farmId: string) =>
    `${this.BASE_URL}/vaccination-schedules/farms/${farmId}`;

  readonly SCHEDULE_DETAIL = (farmId: string, scheduleId: string) =>
    `${this.BASE_URL}/vaccination-schedules/farms/${farmId}/${scheduleId}`;

  readonly UPDATE_SCHEDULE_STATUS = (farmId: string, scheduleId: string) =>
    `${this.BASE_URL}/vaccination-schedules/farms/${farmId}/${scheduleId}/status`;

  // VACCINATION RECORDS
  readonly FARM_RECORDS = (farmId: string) =>
    `${this.BASE_URL}/vaccination-records/farms/${farmId}`;

  readonly RECORD_DETAIL = (farmId: string, vaccinationId: string) =>
    `${this.BASE_URL}/vaccination-records/farms/${farmId}/${vaccinationId}`;

  readonly CREATE_RECORD = (farmId: string) =>
    `/vaccination-records/farms/${farmId}`;
}

export default new VaccinationEndpoint();
