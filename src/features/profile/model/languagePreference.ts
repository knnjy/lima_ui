import type { UserProfileResponse } from "./entities/profileResponse";
import type { ProfileLanguage } from "./userProfileStorage";
import { profileRepositoriesImpl } from "./repositories/profileRepositoriesImpl";

export const DEFAULT_PROFILE_LANGUAGE: ProfileLanguage = "tl";

export function parseProfileLanguage(
  value: string | null | undefined,
): ProfileLanguage | null {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "en") return "en";
  if (normalized === "tl") return "tl";
  return null;
}

export async function ensureProfileLanguagePreference(
  response: UserProfileResponse,
): Promise<ProfileLanguage> {
  const language = parseProfileLanguage(
    response.preferences?.language_code,
  );
  if (language) return language;

  await profileRepositoriesImpl.updatePreferences({
    language_code: DEFAULT_PROFILE_LANGUAGE,
  });
  return DEFAULT_PROFILE_LANGUAGE;
}

export async function loadProfileLanguagePreference(): Promise<ProfileLanguage> {
  const response = await profileRepositoriesImpl.getProfileView();
  return ensureProfileLanguagePreference(response);
}
