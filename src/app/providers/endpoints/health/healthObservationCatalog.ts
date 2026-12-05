export class HealthObservationEndpoint {
  private readonly BASE_URL = "/me/health/observations";

  readonly FARM_OBSERVATIONS = (
    farmId: string,
    page?: number,
    pageSize?: number,
  ) => {
    const path = `${this.BASE_URL}/farms/${encodeURIComponent(farmId)}`;

    if (page === undefined && pageSize === undefined) {
      return path;
    }

    return `${path}?${new URLSearchParams({
      page: String(page ?? 1),
      page_size: String(pageSize ?? 10),
    })}`;
  };

  readonly OBSERVATION_DETAIL = (
    farmId: string,
    observationId: string
  ) =>
    `${this.BASE_URL}/farms/${encodeURIComponent(farmId)}/${encodeURIComponent(observationId)}`;

  readonly OBSERVATION_STATUS = (farmId: string, observationId: string) =>
    `${this.BASE_URL}/farms/${encodeURIComponent(farmId)}/${encodeURIComponent(observationId)}/status`;

  UPDATE_OBSERVATION = (farmId: string, observationId: string) =>
    `${this.BASE_URL}/farms/${encodeURIComponent(farmId)}/${encodeURIComponent(observationId)}/status`;

}

export default new HealthObservationEndpoint();