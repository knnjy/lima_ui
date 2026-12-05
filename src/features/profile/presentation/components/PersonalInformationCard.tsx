import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  Box,
  Button,
  Chip,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { UserProfileData } from "../../model/userProfileStorage";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const FIELD_BORDER = "#D9E3D4";
const ERROR_RED = "#A3261F";
const FIELD_HOVER_BORDER = "#8D9A88";

interface Props {
  profile: UserProfileData;
  isEditing: boolean;
  isSaving: boolean;
  firstNameError: boolean;
  lastNameError: boolean;
  birthDateError: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onUpdate: <K extends keyof UserProfileData>(
    field: K,
    value: UserProfileData[K],
  ) => void;
}

function fieldSx(hasError = false) {
  return {
    "& .MuiOutlinedInput-root": {
      minHeight: 48,
      borderRadius: "8px",
      fontSize: 14,
      "& fieldset": { borderColor: hasError ? ERROR_RED : FIELD_BORDER },
      "&:hover fieldset": {
        borderColor: hasError ? ERROR_RED : FIELD_HOVER_BORDER,
      },
      "&.Mui-focused fieldset": {
        borderColor: hasError ? ERROR_RED : PROFILE_GREEN,
        borderWidth: 2,
      },
    },
    "& .MuiInputLabel-root": { color: MUTED_TEXT, fontSize: 13 },
    "& .MuiFormHelperText-root": { mx: 0, fontSize: 12 },
  };
}

export function PersonalInformationCard({
  profile,
  isEditing,
  isSaving,
  firstNameError,
  lastNameError,
  birthDateError,
  onEdit,
  onCancel,
  onUpdate,
}: Props) {
  const { t } = useTranslation("userProfile");
  const today = new Date();
  const maxDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 0,
        borderColor: FIELD_BORDER,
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
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
            px: { xs: 2.25, sm: 3 },
            py: 1.5,
            bgcolor: "#E6EFE1",
            borderBottom: `1px solid ${FIELD_BORDER}`,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: 36,
                height: 36,
                bgcolor: "#FFFFFF",
                color: PROFILE_GREEN,
                border: `1px solid ${FIELD_BORDER}`,
                borderRadius: "10px",
                flex: "none",
              }}
            >
              <BadgeOutlinedIcon fontSize="small" />
            </Box>
            <Typography
              component="h2"
              sx={{ color: PROFILE_GREEN, fontSize: 18, fontWeight: 700 }}
            >
              {t("personalInformation")}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Chip
              label={t("requiredFields")}
              size="small"
              sx={{
                bgcolor: "#FFFFFF",
                color: PROFILE_GREEN,
                border: `1px solid ${FIELD_BORDER}`,
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 600,
              }}
            />
            {!isEditing && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<EditOutlinedIcon />}
                onClick={onEdit}
                sx={{
                  minHeight: 34,
                  borderColor: FIELD_BORDER,
                  borderRadius: "8px",
                  bgcolor: "#FFFFFF",
                  color: PROFILE_GREEN,
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: "none",
                }}
              >
                {t("edit")}
              </Button>
            )}
          </Stack>
        </Box>

        <Stack spacing={2.5} sx={{ p: { xs: 2.25, sm: 3 } }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: "20px 16px",
            }}
          >
            <TextField
              required
              label={t("firstName")}
              autoComplete="given-name"
              value={profile.firstName}
              InputProps={{ readOnly: !isEditing }}
              onChange={(event) => onUpdate("firstName", event.currentTarget.value)}
              error={firstNameError}
              helperText={firstNameError ? t("requiredField") : " "}
              fullWidth
              sx={fieldSx(firstNameError)}
            />
            <TextField
              required
              label={t("lastName")}
              autoComplete="family-name"
              value={profile.lastName}
              InputProps={{ readOnly: !isEditing }}
              onChange={(event) => onUpdate("lastName", event.currentTarget.value)}
              error={lastNameError}
              helperText={lastNameError ? t("requiredField") : " "}
              fullWidth
              sx={fieldSx(lastNameError)}
            />
            <TextField
              label={t("middleName")}
              autoComplete="additional-name"
              value={profile.middleName}
              InputProps={{ readOnly: !isEditing }}
              onChange={(event) => onUpdate("middleName", event.currentTarget.value)}
              fullWidth
              sx={fieldSx()}
            />
            <TextField
              label={t("suffix")}
              placeholder="e.g. Jr., Sr., III"
              value={profile.suffix}
              InputProps={{ readOnly: !isEditing }}
              onChange={(event) => onUpdate("suffix", event.currentTarget.value)}
              fullWidth
              sx={fieldSx()}
            />
            <TextField
              type="date"
              label={t("birthDate")}
              value={profile.birthDate}
              InputProps={{ readOnly: !isEditing }}
              onChange={(event) => onUpdate("birthDate", event.currentTarget.value)}
              inputProps={{ max: maxDate, "aria-label": t("birthDate") }}
              InputLabelProps={{ shrink: true }}
              error={birthDateError}
              helperText={birthDateError ? t("futureBirthDate") : " "}
              fullWidth
              sx={fieldSx(birthDateError)}
            />
            <TextField
              select
              disabled={!isEditing}
              label={t("gender")}
              value={profile.gender}
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "" ||
                  value === "female" ||
                  value === "male" ||
                  value === "prefer-not-to-say"
                ) {
                  onUpdate("gender", value);
                }
              }}
              fullWidth
              sx={fieldSx()}
            >
              <MenuItem value="">{t("selectGender")}</MenuItem>
              <MenuItem value="female">{t("female")}</MenuItem>
              <MenuItem value="male">{t("male")}</MenuItem>
              <MenuItem value="prefer-not-to-say">{t("preferNotToSay")}</MenuItem>
            </TextField>
          </Box>
          <Typography sx={{ color: MUTED_TEXT, fontSize: 13, lineHeight: 1.5 }}>
            {t("personalDetailsNote")}
          </Typography>
          {isEditing && (
            <Stack direction="row" justifyContent="flex-end" spacing={1.25}>
              <Button
                type="button"
                variant="outlined"
                onClick={onCancel}
                disabled={isSaving}
                sx={{
                  minHeight: 46,
                  borderColor: FIELD_BORDER,
                  borderRadius: "8px",
                  color: PROFILE_GREEN,
                  fontWeight: 600,
                  textTransform: "none",
                }}
              >
                {t("cancel")}
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={isSaving}
                sx={{
                  minHeight: 46,
                  borderRadius: "8px",
                  bgcolor: PROFILE_GREEN,
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#28563D" },
                }}
              >
                {isSaving ? t("saving") : t("save")}
              </Button>
            </Stack>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
