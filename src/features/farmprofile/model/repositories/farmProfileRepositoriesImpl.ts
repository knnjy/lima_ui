import { apiClient } from "../../../../app/providers/clients/api_client";
import { FarmProfileEndpoints } from "../../../../app/providers/endpoints/farmProfileEndpoints";
import type { FarmGeneralSettings } from "../entities/farmProfileResponse";
import type { FarmProfileRepositories } from "./farmProfileRepositories";

export const farmProfileRepositoriesImpl: FarmProfileRepositories = {
  async getFarmSetting(farmID: string): Promise<FarmGeneralSettings> {
    return apiClient.get<FarmGeneralSettings>(
      FarmProfileEndpoints.getFarmSetting(farmID),
    );
  },
};
