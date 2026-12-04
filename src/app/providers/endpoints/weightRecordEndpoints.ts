class WeightRecordEndpoint {
  private readonly BASE_URL = "/me/weight-records";

  readonly CREATE_RECORD = `${this.BASE_URL}/create`;

  readonly LIST_RECORDS = (page?: number, pageSize?: number) => {
    if (page === undefined && pageSize === undefined) {
      return this.BASE_URL;
    }

    return `${this.BASE_URL}?${new URLSearchParams({
      page: String(page ?? 1),
      page_size: String(pageSize ?? 10),
    })}`;
  };
}

export default new WeightRecordEndpoint();