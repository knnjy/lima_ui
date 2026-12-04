import type { ProfileCreateRequest } from "../entities/profileCreateRequest";

export interface ProfileStatus {
    has_profile: boolean;
    has_user_preferences: boolean;
}

export interface ProfileRepositories {
    getProfileStatus(): Promise<ProfileStatus>;

    createProfile(payload: ProfileCreateRequest): Promise<unknown>;
}