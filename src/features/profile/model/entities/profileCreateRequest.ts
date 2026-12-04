export interface ProfileCreateRequest {
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  suffix?: string | null;
  birth_date?: string | null; // YYYY-MM-DD
  gender?: string | null;
  profile_photo_path?: string | null;
}