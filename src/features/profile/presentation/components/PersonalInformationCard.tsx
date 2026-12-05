import {
  Box,
  Button,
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
  firstNameError: boolean;
  lastNameError: boolean;
  birthDateError: boolean;
  hasChanges: boolean;
  isSaving: boolean;
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => boolean | Promise<boolean>;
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
  firstNameError,
  lastNameError,
  birthDateError,
  hasChanges,
  isSaving,
  isEditing,
  onEdit,
  onSave,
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

  const renderField = (label: string, value: string) => (
    <Box>
      <Typography
        sx={{ color: MUTED_TEXT, fontSize: 12, fontWeight: 600, mb: 0.75 }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          color: value ? PROFILE_GREEN : MUTED_TEXT,
          fontSize: 14,
          fontWeight: 500,
          minHeight: 24,
          overflowWrap: "anywhere",
        }}
      >
        {value || t("notProvided")}
      </Typography>
    </Box>
  );

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.25, sm: 3 },
        borderColor: FIELD_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
      }}
    >
      <Stack spacing={2.5}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 20, fontWeight: 700 }}>
            {t("personalInformation")}
          </Typography>
          {isEditing ? (
            <Typography sx={{ color: MUTED_TEXT, fontSize: 12 }}>
              {t("requiredFields")}
            </Typography>
          ) : (
            <Button
              variant="outlined"
              onClick={onEdit}
              sx={{
                borderColor: FIELD_BORDER,
                color: PROFILE_GREEN,
                borderRadius: "8px",
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              {t("edit")}
            </Button>
          )}
        </Box>

        {isEditing ? (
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
              onChange={(event) => onUpdate("middleName", event.currentTarget.value)}
              fullWidth
              sx={fieldSx()}
            />
            <TextField
              label={t("suffix")}
              placeholder="e.g. Jr., Sr., III"
              value={profile.suffix}
              onChange={(event) => onUpdate("suffix", event.currentTarget.value)}
              fullWidth
              sx={fieldSx()}
            />
            <TextField
              type="date"
              label={t("birthDate")}
              value={profile.birthDate}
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
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: "24px 16px",
            }}
          >
            {renderField(t("firstName"), profile.firstName.trim())}
            {renderField(t("lastName"), profile.lastName.trim())}
            {renderField(t("middleName"), profile.middleName.trim())}
            {renderField(t("suffix"), profile.suffix.trim())}
            {renderField(t("birthDate"), profile.birthDate)}
            {renderField(
              t("gender"),
              profile.gender
                ? t(
                    profile.gender === "female"
                      ? "female"
                      : profile.gender === "male"
                        ? "male"
                        : "preferNotToSay",
                  )
                : "",
            )}
          </Box>
        )}
        <Typography sx={{ color: MUTED_TEXT, fontSize: 13, lineHeight: 1.5 }}>
          {t("personalDetailsNote")}
        </Typography>
        {isEditing && (
          <Stack direction="row" justifyContent="flex-end" spacing={1.25}>
            <Button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              variant="outlined"
              sx={{
                minHeight: 44,
                borderColor: FIELD_BORDER,
                borderRadius: "8px",
                color: PROFILE_GREEN,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              {t("cancel")}
            </Button>
            {hasChanges && (
              <Button
                type="button"
                onClick={onSave}
                disabled={isSaving}
                variant="contained"
                sx={{
                  minHeight: 44,
                  borderRadius: "8px",
                  bgcolor: PROFILE_GREEN,
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#28563D" },
                }}
              >
                {isSaving ? t("saving") : t("save")}
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
