import { Box, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";

interface Props {
  farmId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export function FarmRecordCard({ farmId, createdBy, createdAt, updatedAt }: Props) {
  const { t } = useTranslation("farmProfile");
  const records = [
    { label: t("farmId"), value: farmId },
    { label: t("createdBy"), value: createdBy },
    { label: t("createdAt"), value: createdAt },
    { label: t("updatedAt"), value: updatedAt },
  ];

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.25, sm: 3 },
        borderColor: SOFT_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
      }}
    >
      <Stack spacing={2}>
        <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 20, fontWeight: 700 }}>
          {t("farmRecord")}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
            gap: 2,
          }}
        >
          {records.map((record) => (
            <Box key={record.label}>
              <Typography sx={{ color: MUTED_TEXT, fontSize: 12, fontWeight: 500 }}>
                {record.label}
              </Typography>
              <Typography sx={{ mt: 0.5, color: PROFILE_GREEN, fontSize: 14, fontWeight: 600 }}>
                {record.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Stack>
    </Paper>
  );
}
