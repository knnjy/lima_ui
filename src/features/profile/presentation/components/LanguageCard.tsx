import { MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ProfileLanguage } from "../../model/userProfileStorage";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const FIELD_BORDER = "#D9E3D4";

interface Props {
  language: ProfileLanguage;
  onChange: (language: ProfileLanguage) => void;
}

export function LanguageCard({ language, onChange }: Props) {
  const { t } = useTranslation("userProfile");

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
      <Stack spacing={2}>
        <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 20, fontWeight: 700 }}>
          {t("language")}
        </Typography>
        <Typography sx={{ color: MUTED_TEXT, fontSize: 13 }}>
          {t("timezone")}
        </Typography>
        <TextField
          select
          label={t("language")}
          value={language}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "en" || value === "tl") onChange(value);
          }}
          sx={{
            maxWidth: 360,
            "& .MuiOutlinedInput-root": {
              minHeight: 48,
              borderRadius: "8px",
              fontSize: 14,
              "& fieldset": { borderColor: FIELD_BORDER },
              "&.Mui-focused fieldset": { borderColor: PROFILE_GREEN },
            },
            "& .MuiInputLabel-root": { color: MUTED_TEXT, fontSize: 13 },
          }}
        >
          <MenuItem value="en">{t("english")}</MenuItem>
          <MenuItem value="tl">{t("filipino")}</MenuItem>
        </TextField>
      </Stack>
    </Paper>
  );
}
