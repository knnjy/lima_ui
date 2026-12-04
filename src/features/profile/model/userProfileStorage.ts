export type ProfileLanguage = "en" | "tl";
export type ProfileGender = "" | "female" | "male" | "prefer-not-to-say";

export interface UserProfileData {
  firstName: string;
  lastName: string;
  middleName: string;
  suffix: string;
  birthDate: string;
  gender: ProfileGender;
  photoDataUrl: string | null;
  language: ProfileLanguage;
}

export type ProfileReadResult =
  | { ok: true; value: UserProfileData | null }
  | { ok: false; message: string };

export type ProfileWriteResult =
  | { ok: true }
  | { ok: false; message: string };

export const USER_PROFILE_STORAGE_KEY = "lima.userProfile.v1";
export const USER_PROFILE_UPDATED_EVENT = "lima:user-profile-updated";

// This local storage is a temporary stand-in for the API.
export const emptyUserProfile = (language: ProfileLanguage): UserProfileData => ({
  firstName: "",
  lastName: "",
  middleName: "",
  suffix: "",
  birthDate: "",
  gender: "",
  photoDataUrl: null,
  language,
});

export function isUserProfileData(value: unknown): value is UserProfileData {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;
  const validBirthDate =
    typeof profile.birthDate === "string" &&
    (profile.birthDate === "" ||
      (/^\d{4}-\d{2}-\d{2}$/.test(profile.birthDate) &&
        !Number.isNaN(Date.parse(`${profile.birthDate}T00:00:00`))));
  const validPhoto =
    profile.photoDataUrl === null ||
    (typeof profile.photoDataUrl === "string" &&
      /^data:image\/(?:jpeg|png);base64,/.test(profile.photoDataUrl));

  return (
    typeof profile.firstName === "string" &&
    typeof profile.lastName === "string" &&
    typeof profile.middleName === "string" &&
    typeof profile.suffix === "string" &&
    validBirthDate &&
    (profile.gender === "" ||
      profile.gender === "female" ||
      profile.gender === "male" ||
      profile.gender === "prefer-not-to-say") &&
    validPhoto &&
    (profile.language === "en" || profile.language === "tl")
  );
}

export function readUserProfile(): ProfileReadResult {
  try {
    const stored = window.localStorage.getItem(USER_PROFILE_STORAGE_KEY);
    if (stored === null) return { ok: true, value: null };

    const parsed: unknown = JSON.parse(stored);
    if (!isUserProfileData(parsed)) {
      return {
        ok: false,
        message: "Saved profile data is invalid and could not be loaded.",
      };
    }

    return { ok: true, value: parsed };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Saved profile data could not be read from this browser.",
    };
  }
}

export function writeUserProfile(profile: UserProfileData): ProfileWriteResult {
  if (!isUserProfileData(profile)) {
    return {
      ok: false,
      message: "Profile data could not be saved because its fields are invalid.",
    };
  }

  try {
    window.localStorage.setItem(
      USER_PROFILE_STORAGE_KEY,
      JSON.stringify(profile),
    );
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Profile data could not be saved in this browser.",
    };
  }

  window.dispatchEvent(
    new CustomEvent<UserProfileData>(USER_PROFILE_UPDATED_EVENT, {
      detail: profile,
    }),
  );
  return { ok: true };
}

export function publishUserProfilePreview(profile: UserProfileData): void {
  window.dispatchEvent(
    new CustomEvent<UserProfileData>(USER_PROFILE_UPDATED_EVENT, {
      detail: profile,
    }),
  );
}
