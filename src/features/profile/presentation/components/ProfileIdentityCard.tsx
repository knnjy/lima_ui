import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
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
  isEditing: boolean;
  photoError: string | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onSelectPhoto: (file: File | null) => void;
  onRemovePhoto: () => void;
}

export function ProfileIdentityCard({
  profile,
  fullName,
  initials,
  isEditing,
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
        p: 0,
        borderColor: SOFT_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
        overflow: "hidden",
      }}
    >
      <Stack spacing={0}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: 2,
            py: 1.5,
            bgcolor: "#E6EFE1",
            borderBottom: `1px solid ${SOFT_BORDER}`,
          }}
        >
          <Avatar
            variant="rounded"
            sx={{
              width: 36,
              height: 36,
              bgcolor: "#FFFFFF",
              color: PROFILE_GREEN,
              border: `1px solid ${SOFT_BORDER}`,
              borderRadius: "10px",
            }}
          >
            <PersonOutlineIcon fontSize="small" />
          </Avatar>
          <Typography
            component="h2"
            sx={{ color: PROFILE_GREEN, fontSize: 16, fontWeight: 700 }}
          >
            {t("personalAccount")}
          </Typography>
        </Box>

        <Stack
          spacing={1.75}
          alignItems="center"
          sx={{ p: { xs: 2.25, sm: 2.5 } }}
        >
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
              border: "3px solid #D9E7D1",
              boxShadow: "0 0 0 2px #FFFFFF",
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ textAlign: "center", minWidth: 0 }}>
            <Typography
              sx={{
                color: PROFILE_GREEN,
                fontSize: 18,
                fontWeight: 700,
                lineHeight: 1.35,
                overflowWrap: "anywhere",
              }}
            >
              {fullName || t("yourProfile")}
            </Typography>
            <Typography sx={{ mt: 0.5, color: MUTED_TEXT, fontSize: 12 }}>
              {t("photoHint")}
            </Typography>
          </Box>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            disabled={!isEditing}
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
          <Stack spacing={0.75} sx={{ width: "100%" }}>
            <Button
              variant="outlined"
              startIcon={<CloudUploadOutlinedIcon />}
              onClick={() => fileInputRef.current?.click()}
              disabled={!isEditing}
              sx={{
                minHeight: 42,
                borderColor: "#829782",
                borderRadius: "8px",
                color: PROFILE_GREEN,
                fontSize: 13,
                fontWeight: 600,
                textTransform: "none",
                "&:focus-visible": {
                  outline: `3px solid ${FOCUS_GREEN}`,
                  outlineOffset: 2,
                },
              }}
            >
              {t("changePhoto")}
            </Button>
            <Button
              onClick={onRemovePhoto}
              disabled={!isEditing || !profile.photoDataUrl}
              sx={{
                minHeight: 36,
                borderRadius: 1,
                color: PROFILE_GREEN,
                fontSize: 13,
                fontWeight: 600,
                textTransform: "none",
                "&:focus-visible": {
                  outline: `3px solid ${FOCUS_GREEN}`,
                  outlineOffset: 2,
                },
              }}
            >
              {t("removePhoto")}
            </Button>
          </Stack>
          {photoError && (
            <Typography
              role="alert"
              aria-live="polite"
              sx={{ color: ERROR_RED, fontSize: 12, textAlign: "center" }}
            >
              {photoError}
            </Typography>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
