export interface UserPreferencesResponse {
  user_id: string;
  language_code: string;
  timezone: string;
  updated_at: string; // ISO 8601 datetime
}

export interface ProfileResponse {
  user_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  birth_date: string | null; // YYYY-MM-DD
  gender: string | null;
  profile_photo_path: string | null;
  created_at: string; // ISO 8601 datetime
  updated_at: string; // ISO 8601 datetime
}

export interface UserProfileResponse {
  profile: ProfileResponse | null;
  preferences: UserPreferencesResponse | null;
}