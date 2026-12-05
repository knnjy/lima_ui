import type { ProfileLanguage } from "../userProfileStorage";

export interface ProfileUpdate {
  first_name?: string;
  middle_name?: string | null;
  last_name?: string;
  suffix?: string | null;
  birth_date?: string | null;
  gender?: string | null;
  profile_photo_path?: string | null;
}

export interface UserPreferencesUpdate {
  language_code: ProfileLanguage;
}