import type { ProfileCreateRequest } from "../entities/profileCreateRequest";
import type { UserProfileResponse } from "../entities/profileResponse";
import type { ProfileUpdate } from "../entities/profileUpdateRequest";

export interface ProfileStatus {
    has_profile: boolean;
    has_user_preferences: boolean;
}

export interface ProfileRepositories {
    getProfileStatus(): Promise<ProfileStatus>;
    getProfileView(): Promise<UserProfileResponse>;
    updateProfile(payload: ProfileUpdate): Promise<unknown>;
    createProfile(payload: ProfileCreateRequest): Promise<unknown>;
}