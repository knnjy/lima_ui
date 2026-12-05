import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import { Box, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ProfileLanguage } from "../../model/userProfileStorage";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const FIELD_BORDER = "#D9E3D4";

interface Props {
  language: ProfileLanguage;
  isEditing: boolean;
  onChange: (language: ProfileLanguage) => void;
}

export function LanguageCard({ language, isEditing, onChange }: Props) {
  const { t } = useTranslation("userProfile");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.25, sm: 2.5 },
        borderColor: FIELD_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
        bgcolor: "#E6EFE1",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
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
            <LanguageOutlinedIcon fontSize="small" />
          </Box>
          <Box>
            <Typography
              component="h2"
              sx={{ color: PROFILE_GREEN, fontSize: 16, fontWeight: 700 }}
            >
              {t("language")}
            </Typography>
            <Typography sx={{ color: MUTED_TEXT, fontSize: 12 }}>
              {t("timezone")}
            </Typography>
          </Box>
        </Stack>
        <TextField
          select
          disabled={!isEditing}
          value={language}
          inputProps={{ "aria-label": t("language") }}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "en" || value === "tl") onChange(value);
          }}
          sx={{
            width: { xs: "100%", sm: 180 },
            "& .MuiOutlinedInput-root": {
              minHeight: 44,
              borderRadius: "8px",
              fontSize: 14,
              bgcolor: "#FFFFFF",
              "& fieldset": { borderColor: FIELD_BORDER },
              "&.Mui-focused fieldset": { borderColor: PROFILE_GREEN },
            },
          }}
        >
          <MenuItem value="en">{t("english")}</MenuItem>
          <MenuItem value="tl">{t("filipino")}</MenuItem>
        </TextField>
      </Stack>
    </Paper>
  );
}
