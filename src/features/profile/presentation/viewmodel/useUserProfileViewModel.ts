import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../../../../app/localization/i18n";
import {
  DEFAULT_PROFILE_LANGUAGE,
  ensureProfileLanguagePreference,
} from "../../model/languagePreference";
import { profileRepositoriesImpl } from "../../model/repositories/profileRepositoriesImpl";
import {
  emptyUserProfile,
  publishUserProfilePreview,
  readUserProfile,
  writeUserProfile,
  type ProfileGender,
  type ProfileLanguage,
  type UserProfileData,
} from "../../model/userProfileStorage";

function currentLanguage(): ProfileLanguage {
  return i18n.resolvedLanguage?.startsWith("tl") ? "tl" : "en";
}

function todayLocalDate(): string {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

function mapGender(value: string | null): ProfileGender {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "female") return "female";
  if (normalized === "male") return "male";
  if (
    normalized === "prefer-not-to-say" ||
    normalized === "prefer not to say"
  ) {
    return "prefer-not-to-say";
  }
  return "";
}

const personalInformationFields = [
  "firstName",
  "lastName",
  "middleName",
  "suffix",
  "birthDate",
  "gender",
] as const satisfies readonly (keyof UserProfileData)[];

function downscalePhoto(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      try {
        const scale = Math.min(1, 256 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("This browser could not prepare the selected photo.");
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL(file.type));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("This photo could not be opened."));
    };
    image.src = objectUrl;
  });
}

export function useUserProfileViewModel(
  onLogout: () => void | Promise<void>,
) {
  const { t } = useTranslation("userProfile");
  const [initialRead] = useState(() => readUserProfile());
  const [savedProfile, setSavedProfile] = useState<UserProfileData>(() => {
    if (initialRead.ok && initialRead.value) return initialRead.value;
    return emptyUserProfile(currentLanguage());
  });
  const [draft, setDraft] = useState<UserProfileData>(() => {
    if (initialRead.ok && initialRead.value) return initialRead.value;
    return emptyUserProfile(currentLanguage());
  });
  const [showRequiredError, setShowRequiredError] = useState(false);
  const [birthDateError, setBirthDateError] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(
    initialRead.ok ? null : initialRead.message,
  );
  const [savedConfirmation, setSavedConfirmation] = useState(false);
  const [profileUpdateError, setProfileUpdateError] = useState<string | null>(
    null,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [languagePreferenceError, setLanguagePreferenceError] = useState<
    string | null
  >(null);
  const [languagePreferenceSaved, setLanguagePreferenceSaved] =
    useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void i18n.changeLanguage(savedProfile.language);
  }, [savedProfile.language]);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await profileRepositoriesImpl.getProfileView();
        if (!active) return;

        let language = DEFAULT_PROFILE_LANGUAGE;
        try {
          language = await ensureProfileLanguagePreference(response);
          if (!active) return;
          setLanguagePreferenceSaved(true);
          setLanguagePreferenceError(null);
        } catch (preferenceError) {
          if (!active) return;
          setLanguagePreferenceSaved(false);
          setLanguagePreferenceError(
            preferenceError instanceof Error
              ? preferenceError.message
              : i18n.t("userProfile:languagePreferenceFallbackError"),
          );
        }

        const localProfile =
          initialRead.ok && initialRead.value
            ? initialRead.value
            : emptyUserProfile(language);
        const apiProfile: UserProfileData = {
          firstName:
            response.profile?.first_name?.trim() ?? localProfile.firstName,
          lastName:
            response.profile?.last_name?.trim() ?? localProfile.lastName,
          middleName:
            response.profile?.middle_name?.trim() ?? localProfile.middleName,
          suffix: response.profile?.suffix?.trim() ?? localProfile.suffix,
          birthDate: response.profile?.birth_date ?? localProfile.birthDate,
          gender: response.profile?.gender
            ? mapGender(response.profile.gender)
            : localProfile.gender,
          photoDataUrl: localProfile.photoDataUrl,
          language,
        };

        setSavedProfile(apiProfile);
        setDraft(apiProfile);
        setLoadError(null);
        publishUserProfilePreview(apiProfile);
      } catch (error) {
        if (!active) return;
        setLanguagePreferenceSaved(false);
        setLanguagePreferenceError(
          error instanceof Error
            ? error.message
            : i18n.t("userProfile:languagePreferenceFallbackError"),
        );
        setLoadError(
          error instanceof Error
            ? error.message
            : i18n.t("userProfile:profileCouldNotBeLoaded"),
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [initialRead]);

  const updateField = <K extends keyof UserProfileData>(
    field: K,
    value: UserProfileData[K],
  ) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setShowRequiredError(false);
    setBirthDateError(false);
    setStorageError(null);
    setProfileUpdateError(null);
    setSavedConfirmation(false);
  };

  const changeLanguage = (language: ProfileLanguage) => {
    updateField("language", language);
    void i18n.changeLanguage(language);
  };

  const selectPhoto = async (file: File | null) => {
    if (!file) return;
    setSavedConfirmation(false);
    setStorageError(null);
    if (
      !["image/jpeg", "image/png"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setPhotoError(t("photoTypeError"));
      return;
    }

    try {
      const photoDataUrl = await downscalePhoto(file);
      setDraft((current) => ({ ...current, photoDataUrl }));
      setPhotoError(null);
      setSavedConfirmation(false);
      publishUserProfilePreview({ ...savedProfile, photoDataUrl });
    } catch (error) {
      setPhotoError(
        error instanceof Error ? error.message : t("photoReadError"),
      );
    }
  };

  const removePhoto = () => {
    setDraft((current) => ({ ...current, photoDataUrl: null }));
    setPhotoError(null);
    setSavedConfirmation(false);
    publishUserProfilePreview({ ...savedProfile, photoDataUrl: null });
  };

  const save = async (): Promise<boolean> => {
    if (isSaving) return false;

    const normalized: UserProfileData = {
      ...draft,
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      middleName: draft.middleName.trim(),
      suffix: draft.suffix.trim(),
    };

    const missingRequiredName = !normalized.firstName || !normalized.lastName;
    const hasFutureBirthDate =
      normalized.birthDate !== "" && normalized.birthDate > todayLocalDate();
    setShowRequiredError(missingRequiredName);
    setBirthDateError(hasFutureBirthDate);
    setSavedConfirmation(false);
    setStorageError(null);
    setProfileUpdateError(null);

    if (missingRequiredName || hasFutureBirthDate) return false;

    const hasPersonalChanges = personalInformationFields.some(
      (field) => normalized[field] !== savedProfile[field],
    );
    const hasLanguageChanges = normalized.language !== savedProfile.language;
    setIsSaving(true);

    let profileSaved = false;
    try {
      if (hasPersonalChanges) {
        await profileRepositoriesImpl.updateProfile({
          first_name: normalized.firstName,
          last_name: normalized.lastName,
          middle_name: normalized.middleName || null,
          suffix: normalized.suffix || null,
          birth_date: normalized.birthDate || null,
          gender: normalized.gender || null,
        });
        profileSaved = true;
      }

      if (hasLanguageChanges || !languagePreferenceSaved) {
        await profileRepositoriesImpl.updatePreferences({
          language_code: normalized.language,
        });
        setLanguagePreferenceSaved(true);
        setLanguagePreferenceError(null);
      }

      const result = writeUserProfile(normalized);
      if (!result.ok) {
        setStorageError(result.message || t("storageWriteError"));
        return false;
      }

      setSavedProfile(normalized);
      setDraft(normalized);
      setSavedConfirmation(true);
      return true;
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : t("profileUpdateError");
      setProfileUpdateError(
        `${profileSaved && (hasLanguageChanges || !languagePreferenceSaved)
          ? t("partialProfileUpdateError")
          : t("profileUpdateError")} ${detail}`,
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const cancel = () => {
    setDraft(savedProfile);
    setShowRequiredError(false);
    setBirthDateError(false);
    setPhotoError(null);
    setStorageError(null);
    setProfileUpdateError(null);
    setSavedConfirmation(false);
    void i18n.changeLanguage(savedProfile.language);
    publishUserProfilePreview(savedProfile);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fullName = [
    savedProfile.firstName,
    savedProfile.middleName,
    savedProfile.lastName,
    savedProfile.suffix,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
  const initials = `${savedProfile.firstName.trim().charAt(0)}${savedProfile.lastName
    .trim()
    .charAt(0)}`.toUpperCase();

  return {
    draft,
    isLoading,
    loadError,
    languagePreferenceError,
    fullName,
    initials,
    savedConfirmation,
    profileUpdateError,
    isSaving,
    showRequiredError,
    firstNameError: showRequiredError && !draft.firstName.trim(),
    lastNameError: showRequiredError && !draft.lastName.trim(),
    birthDateError,
    photoError,
    storageError,
    fileInputRef,
    onLogout,
    updateField,
    changeLanguage,
    selectPhoto,
    removePhoto,
    save,
    cancel,
  };
}

export type UserProfileViewModel = ReturnType<typeof useUserProfileViewModel>;
