import type { FarmGeneralSettings } from "../entities/farmProfileResponse";

export interface FarmProfileRepositories {
  getFarmSetting(farmID: string): Promise<FarmGeneralSettings>;
  removeMember(membershipId: string, farmId: string): Promise<void>;
}