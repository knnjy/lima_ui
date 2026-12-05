import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import {
  Avatar,
  Box,
  Button,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../../../app/layout/AuthLayout";
import { SetupProgress } from "../components/SetupProgress";
import dashboardBackground from "../../../dashboard/presentation/assets/dashboard-content-background.png";

export default function OnboardingPhotoPage() {
  const { t } = useTranslation("ui");
  const navigate = useNavigate();
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(photo);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photo]);

  const clearPhoto = () => {
    setPhoto(null);
    if (photoInputRef.current) photoInputRef.current.value = "";
  };

  return (
    <AuthLayout
      title={t("onboarding.profilePhotoTitle")}
      subtitle={t("onboarding.profilePhotoDescription")}
      backgroundImage={dashboardBackground}
    >
      <SetupProgress activeStep={2} />
      <Stack spacing={2.5} alignItems="center">
        <Avatar
          src={photoPreview ?? undefined}
          alt={t("onboarding.profilePhotoPreview")}
          sx={{ width: 112, height: 112, bgcolor: "secondary.light" }}
        >
          <PersonOutlineIcon sx={{ fontSize: 64, color: "primary.main" }} />
        </Avatar>

        <Button
          component="label"
          variant="outlined"
          startIcon={<PhotoCameraOutlinedIcon />}
          sx={{ textTransform: "none" }}
        >
          {t("onboarding.choosePhoto")}
          <input
            ref={photoInputRef}
            hidden
            type="file"
            accept="image/*"
            onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
          />
        </Button>

        {photo && (
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              {photo.name}
            </Typography>
            <Button
              size="small"
              onClick={clearPhoto}
              sx={{ textTransform: "none" }}
            >
              {t("onboarding.removePhoto")}
            </Button>
          </Box>
        )}

        <Stack spacing={1.5} sx={{ width: "100%" }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={!photo}
            onClick={() => navigate("/home")}
            sx={{ textTransform: "none", minHeight: 48 }}
          >
            {t("onboarding.finishSetup")}
          </Button>
          <Button
            fullWidth
            variant="text"
            onClick={() => navigate("/home")}
            sx={{ textTransform: "none" }}
          >
            {t("onboarding.skipForNow")}
          </Button>
        </Stack>
      </Stack>
    </AuthLayout>
  );
}