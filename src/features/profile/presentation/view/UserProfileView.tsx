import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import type { FormEvent } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { AccountLayout } from "../../../../app/layout/Account";
import { tokens } from "../../../../shared/theme/tokens";
import { LanguageCard } from "../components/LanguageCard";
import { PersonalInformationCard } from "../components/PersonalInformationCard";
import { ProfileActionsBar } from "../components/ProfileActionsBar";
import { ProfileIdentityCard } from "../components/ProfileIdentityCard";
import { useUserProfileViewModel } from "../viewmodel/useUserProfileViewModel";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";
const ERROR_BACKGROUND = "#FFF1ED";
const ERROR_TEXT = "#A3261F";
const SUCCESS_BACKGROUND = "#EAF4E7";
const SUCCESS_TEXT = "#315B36";

interface Props {
  onLogout: () => void | Promise<void>;
}

export function UserProfileView({ onLogout }: Props) {
  const { t } = useTranslation("userProfile");
  const navigate = useNavigate();
  const vm = useUserProfileViewModel(onLogout);
  const [isEditingPersonalInformation, setIsEditingPersonalInformation] =
    useState(false);

  const save = async () => {
    const saved = await vm.save();
    if (saved) setIsEditingPersonalInformation(false);
    return saved;
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void save();
  };

  return (
    <AccountLayout onLogout={vm.onLogout}>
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
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/home")}
          sx={{
            alignSelf: "flex-start",
            color: PROFILE_GREEN,
            fontWeight: 600,
            textTransform: "none",
          }}
        >
          {t("yourFarms")}
        </Button>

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
            {t("profileLoadError", { detail: vm.loadError })}
          </Alert>
        )}
        {vm.storageError && (
          <Alert
            severity="error"
            role="alert"
            aria-live="polite"
            sx={{ bgcolor: ERROR_BACKGROUND, color: ERROR_TEXT }}
          >
            {t("storageError", { detail: vm.storageError })}
          </Alert>
        )}
        {vm.profileUpdateError && (
          <Alert
            severity="error"
            role="alert"
            aria-live="polite"
            sx={{ bgcolor: ERROR_BACKGROUND, color: ERROR_TEXT }}
          >
            {t("profileUpdateError", { detail: vm.profileUpdateError })}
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

        <Box component="form" onSubmit={submit} noValidate>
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
                photoError={vm.photoError}
                fileInputRef={vm.fileInputRef}
                onSelectPhoto={(file) => void vm.selectPhoto(file)}
                onRemovePhoto={vm.removePhoto}
              />
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderColor: SOFT_BORDER,
                  borderRadius: "16px",
                  boxShadow: "none",
                  bgcolor: tokens.colors.background.default,
                }}
              >
                <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 16, fontWeight: 700 }}>
                  {t("oneAccountTitle")}
                </Typography>
                <Typography sx={{ mt: 1, color: MUTED_TEXT, fontSize: 13, lineHeight: 1.6 }}>
                  {t("oneAccountBody")}
                </Typography>
              </Paper>
            </Stack>

            <Stack spacing={2.5} sx={{ minWidth: 0 }}>
              <PersonalInformationCard
                profile={vm.draft}
                firstNameError={vm.firstNameError}
                lastNameError={vm.lastNameError}
                birthDateError={vm.birthDateError}
                hasChanges={vm.hasPersonalInformationChanges}
                isSaving={vm.isSaving}
                isEditing={isEditingPersonalInformation}
                onEdit={() => setIsEditingPersonalInformation(true)}
                onSave={save}
                onCancel={() => {
                  vm.cancelPersonalInformation();
                  setIsEditingPersonalInformation(false);
                }}
                onUpdate={vm.updateField}
              />
              <LanguageCard
                language={vm.draft.language}
                onChange={vm.changeLanguage}
              />
              {!isEditingPersonalInformation && vm.hasOtherProfileChanges && (
                <ProfileActionsBar
                  isSaving={vm.isSaving}
                  onCancel={vm.cancel}
                />
              )}
            </Stack>
          </Box>
        </Box>
      </Stack>
    </AccountLayout>
  );
}
