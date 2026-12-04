import { MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { FarmDetailsDraft } from "../../model/farmProfilePreview";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const FIELD_BORDER = "#D9E3D4";

interface Props {
  details: FarmDetailsDraft;
  onUpdate: <K extends keyof FarmDetailsDraft>(
    field: K,
    value: FarmDetailsDraft[K],
  ) => void;
}

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 48,
    borderRadius: "8px",
    fontSize: 14,
    "& fieldset": { borderColor: FIELD_BORDER },
    "&.Mui-focused fieldset": { borderColor: PROFILE_GREEN },
  },
  "& .MuiInputLabel-root": { color: MUTED_TEXT, fontSize: 13 },
};

export function FarmDetailsCard({ details, onUpdate }: Props) {
  const { t } = useTranslation("farmProfile");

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
        <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 20, fontWeight: 700 }}>
          {t("farmDetails")}
        </Typography>
        <Stack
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
            label={t("farmName")}
            value={details.name}
            onChange={(event) => onUpdate("name", event.currentTarget.value)}
            fullWidth
            sx={fieldSx}
          />
          <TextField
            select
            label={t("farmStatus")}
            value={details.status}
            onChange={(event) => onUpdate("status", event.target.value)}
            fullWidth
            sx={fieldSx}
          >
            <MenuItem value="Active">{t("active")}</MenuItem>
            <MenuItem value="Inactive">{t("inactive")}</MenuItem>
          </TextField>
          <TextField
            required
            label={t("province")}
            value={details.province}
            onChange={(event) => onUpdate("province", event.currentTarget.value)}
            fullWidth
            sx={fieldSx}
          />
          <TextField
            required
            label={t("cityMunicipality")}
            value={details.city}
            onChange={(event) => onUpdate("city", event.currentTarget.value)}
            fullWidth
            sx={fieldSx}
          />
          <TextField
            label={t("addressOptional")}
            value={details.address}
            onChange={(event) => onUpdate("address", event.currentTarget.value)}
            fullWidth
            sx={{ ...fieldSx, gridColumn: { xs: "auto", sm: "1 / -1" } }}
          />
        </Stack>
        <Typography sx={{ color: MUTED_TEXT, fontSize: 13 }}>
          {t("ownerDetailsOnly")}
        </Typography>
      </Stack>
    </Paper>
  );
}
