import {
  Alert,
  Box,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import type { FormEvent } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AccountLayout } from "../../../../app/layout/Account";
import { WorkspaceBar } from "../../../../shared/components/WorkspaceBar";
import { tokens } from "../../../../shared/theme/tokens";
import { LanguageCard } from "../components/LanguageCard";
import { PersonalInformationCard } from "../components/PersonalInformationCard";
import { ProfileIdentityCard } from "../components/ProfileIdentityCard";
import { useUserProfileViewModel } from "../viewmodel/useUserProfileViewModel";
import dashboardBackdrop from "../../../dashboard/presentation/assets/dashboard-content-background.png";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const ERROR_BACKGROUND = "#FFF1ED";
const ERROR_TEXT = "#A3261F";
const SUCCESS_BACKGROUND = "#EAF4E7";
const SUCCESS_TEXT = "#315B36";

interface Props {
  onLogout: () => void | Promise<void>;
  workspaceLayout?: boolean;
}

export function UserProfileView({
  onLogout,
  workspaceLayout = false,
}: Props) {
  const { t } = useTranslation("userProfile");
  const vm = useUserProfileViewModel(onLogout);
  const [isEditing, setIsEditing] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (await vm.save()) setIsEditing(false);
  };

  const cancelEditing = () => {
    vm.cancel();
    setIsEditing(false);
  };

  const profileContent = (
    <Box
      sx={{
        width: workspaceLayout ? "auto" : "100%",
        ...(workspaceLayout
          ? {
              minHeight: "100%",
              mx: { xs: -2, md: -4 },
              my: { xs: -2, md: -4 },
              px: { xs: 2, sm: 3, md: 4 },
              py: { xs: 2, md: 3 },
              position: "relative",
              isolation: "isolate",
              "&::before": {
                content: '""',
                position: "absolute",
                inset: 0,
                zIndex: -1,
                pointerEvents: "none",
                backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.48), rgba(247, 248, 242, 0.48)), url("${dashboardBackdrop}")`,
                backgroundPosition: "center",
                backgroundSize: "cover",
              },
            }
          : {}),
      }}
    >
      <Stack
        spacing={{ xs: 2.5, md: 3 }}
        sx={{
          width: "100%",
          maxWidth: 1144,
          mx: "auto",
          fontFamily: tokens.fontFamily.body,
          "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiInputLabel-root, & .MuiFormHelperText-root, & .MuiChip-root": {
            fontFamily: tokens.fontFamily.body,
          },
        }}
      >
        {!workspaceLayout && (
          <WorkspaceBar
            breadcrumb={t("profileBreadcrumb")}
            profile={{
              name: vm.fullName,
              initials: vm.initials,
              photoUrl: vm.draft.photoDataUrl,
            }}
            backHref="/home"
            backLabel={t("yourFarms")}
          />
        )}

        <Box>
          <Typography
            component="h1"
            sx={{
              m: 0,
              color: PROFILE_GREEN,
              fontSize: { xs: 28, sm: 32 },
              fontWeight: 700,
              lineHeight: { xs: "36px", sm: "38px" },
            }}
          >
            {t("title")}
          </Typography>
          <Typography sx={{ mt: 0.75, color: MUTED_TEXT, fontSize: 14, lineHeight: 1.5 }}>
            {t("subtitle")}
          </Typography>
        </Box>

        {vm.isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
            <CircularProgress size={28} aria-label={t("loadingProfile")} />
          </Box>
        )}
        {vm.loadError && (
          <Alert
            severity="error"
            role="alert"
            aria-live="polite"
            sx={{ bgcolor: ERROR_BACKGROUND, color: ERROR_TEXT }}
          >
            {t("profileLoadError")} {vm.loadError}
          </Alert>
        )}
        {vm.languagePreferenceError && (
          <Alert
            severity="warning"
            role="alert"
            aria-live="polite"
            sx={{ bgcolor: ERROR_BACKGROUND, color: ERROR_TEXT }}
          >
            {t("languagePreferenceError")} {vm.languagePreferenceError}
          </Alert>
        )}
        {vm.storageError && (
          <Alert
            severity="error"
            role="alert"
            aria-live="polite"
            sx={{ bgcolor: ERROR_BACKGROUND, color: ERROR_TEXT }}
          >
            {t("storageError")} {vm.storageError}
          </Alert>
        )}
        {vm.profileUpdateError && (
          <Alert
            severity="error"
            role="alert"
            aria-live="polite"
            sx={{ bgcolor: ERROR_BACKGROUND, color: ERROR_TEXT }}
          >
            {vm.profileUpdateError}
          </Alert>
        )}
        {vm.showRequiredError && (
          <Alert
            severity="error"
            role="alert"
            aria-live="polite"
            sx={{ bgcolor: ERROR_BACKGROUND, color: ERROR_TEXT }}
          >
            {t("requiredNamesMessage")}
          </Alert>
        )}
        {vm.savedConfirmation && (
          <Alert
            severity="success"
            role="status"
            aria-live="polite"
            sx={{ bgcolor: SUCCESS_BACKGROUND, color: SUCCESS_TEXT }}
          >
            {t("saved")}
          </Alert>
        )}

        <Box component="form" onSubmit={(event) => void submit(event)} noValidate>
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  md: "minmax(250px, 280px) minmax(0, 1fr)",
                },
                alignItems: "start",
                gap: 3,
              }}
            >
              <Stack spacing={2.5}>
                <ProfileIdentityCard
                  profile={vm.draft}
                  fullName={vm.fullName}
                  initials={vm.initials}
                  isEditing={isEditing}
                  photoError={vm.photoError}
                  fileInputRef={vm.fileInputRef}
                  onSelectPhoto={(file) => void vm.selectPhoto(file)}
                  onRemovePhoto={vm.removePhoto}
                />
              </Stack>

              <Stack spacing={2.5} sx={{ minWidth: 0 }}>
                <PersonalInformationCard
                  profile={vm.draft}
                  firstNameError={vm.firstNameError}
                  lastNameError={vm.lastNameError}
                  birthDateError={vm.birthDateError}
                  isEditing={isEditing}
                  isSaving={vm.isSaving}
                  onEdit={() => setIsEditing(true)}
                  onCancel={cancelEditing}
                  onUpdate={vm.updateField}
                />
              </Stack>
            </Box>

            <LanguageCard
              language={vm.draft.language}
              isEditing={isEditing}
              onChange={vm.changeLanguage}
            />
          </Stack>
        </Box>
      </Stack>
    </Box>
  );

  return workspaceLayout ? (
    profileContent
  ) : (
    <AccountLayout
      onLogout={vm.onLogout}
      backgroundImage={dashboardBackdrop}
      floatingWindow
    >
      {profileContent}
    </AccountLayout>
  );
}
