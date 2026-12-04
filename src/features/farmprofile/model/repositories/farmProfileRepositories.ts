import type { FarmGeneralSettings } from "../entities/farmProfileResponse";

export interface FarmProfileRepositories {
  getFarmSetting(farmID: string): Promise<FarmGeneralSettings>;
}