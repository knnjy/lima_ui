import type { ProfileCreateRequest } from "../entities/profileCreateRequest";
import type { UserProfileResponse } from "../entities/profileResponse";

export interface ProfileStatus {
    has_profile: boolean;
    has_user_preferences: boolean;
}

export interface ProfileRepositories {
    getProfileStatus(): Promise<ProfileStatus>;

    getProfileView(): Promise<UserProfileResponse>;
    createProfile(payload: ProfileCreateRequest): Promise<unknown>;
}