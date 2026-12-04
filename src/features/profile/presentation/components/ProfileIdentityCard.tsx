import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import {
  Avatar,
  Box,
  Button,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import type { RefObject } from "react";
import { useTranslation } from "react-i18next";
import type { UserProfileData } from "../../model/userProfileStorage";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";
const PROFILE_TINT = "#EEF3E8";
const FOCUS_GREEN = "#708D36";
const ERROR_RED = "#A3261F";

interface Props {
  profile: UserProfileData;
  fullName: string;
  initials: string;
  photoError: string | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onSelectPhoto: (file: File | null) => void;
  onRemovePhoto: () => void;
}

export function ProfileIdentityCard({
  profile,
  fullName,
  initials,
  photoError,
  fileInputRef,
  onSelectPhoto,
  onRemovePhoto,
}: Props) {
  const { t } = useTranslation("userProfile");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderColor: SOFT_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
      }}
    >
      <Stack spacing={2}>
        <Typography
          component="p"
          sx={{
            m: 0,
            color: MUTED_TEXT,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 0.8,
          }}
        >
          {t("personalAccount")}
        </Typography>
        <Avatar
          src={profile.photoDataUrl ?? undefined}
          alt={fullName || t("profilePhoto")}
          sx={{
            width: 96,
            height: 96,
            bgcolor: PROFILE_TINT,
            color: PROFILE_GREEN,
            fontSize: 28,
            fontWeight: 600,
          }}
        >
          {initials}
        </Avatar>
        <Box>
          <Typography
            component="h2"
            sx={{
              color: PROFILE_GREEN,
              fontSize: 20,
              fontWeight: 700,
              lineHeight: 1.35,
              overflowWrap: "anywhere",
            }}
          >
            {fullName || t("yourProfile")}
          </Typography>
          <Typography sx={{ mt: 0.75, color: MUTED_TEXT, fontSize: 12 }}>
            {t("photoHint")}
          </Typography>
        </Box>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          aria-label={t("changePhoto")}
          onChange={(event) => {
            onSelectPhoto(event.currentTarget.files?.[0] ?? null);
            event.currentTarget.value = "";
          }}
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
            clip: "rect(0, 0, 0, 0)",
            clipPath: "inset(50%)",
            whiteSpace: "nowrap",
          }}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={<CameraAltOutlinedIcon />}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              minHeight: 42,
              borderColor: SOFT_BORDER,
              borderRadius: 1,
              color: PROFILE_GREEN,
              fontSize: 13,
              fontWeight: 600,
              textTransform: "none",
              "&:focus-visible": { outline: `3px solid ${FOCUS_GREEN}`, outlineOffset: 2 },
            }}
          >
            {t("changePhoto")}
          </Button>
          <Button
            onClick={onRemovePhoto}
            disabled={!profile.photoDataUrl}
            sx={{
              minHeight: 42,
              borderRadius: 1,
              color: PROFILE_GREEN,
              fontSize: 13,
              fontWeight: 600,
              textTransform: "none",
              "&:focus-visible": { outline: `3px solid ${FOCUS_GREEN}`, outlineOffset: 2 },
            }}
          >
            {t("removePhoto")}
          </Button>
        </Stack>
        {photoError && (
          <Typography role="alert" aria-live="polite" sx={{ color: ERROR_RED, fontSize: 12 }}>
            {photoError}
          </Typography>
        )}
      </Stack>
    </Paper>
  );
}
