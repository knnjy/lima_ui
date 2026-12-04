import { apiClient } from "../../../../app/providers/clients/api_client";
import { ProfileEndpoints } from "../../../../app/providers/endpoints/profile_endpoints";
import type { ProfileCreateRequest } from "../entities/profileCreateRequest";
import type { UserProfileResponse } from "../entities/profileResponse";
import type { ProfileRepositories, ProfileStatus } from "./profileRepositories";

export const profileRepositoriesImpl: ProfileRepositories = {
    async getProfileStatus(): Promise<ProfileStatus> {
        return apiClient.get<ProfileStatus>(ProfileEndpoints.profileCheck);
    },

    async getProfileView(): Promise<UserProfileResponse> {
        return apiClient.get<UserProfileResponse>(ProfileEndpoints.getProfileView);
    },
    
    async createProfile(payload: ProfileCreateRequest): Promise<unknown> {
        return apiClient.post<unknown>(ProfileEndpoints.createProfile, payload);
    },
};
