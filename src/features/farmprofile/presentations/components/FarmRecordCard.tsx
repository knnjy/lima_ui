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

const formatDate = (value: string) => {
  if (!value) return "N/A";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export function FarmRecordCard({
  farmId,
  createdBy,
  createdAt,
  updatedAt,
}: Props) {
  const { t } = useTranslation("farmProfile");
  const records = [
    { label: t("farmId"), value: farmId || "N/A" },
    { label: t("createdBy"), value: createdBy || "N/A" },
    { label: t("createdAt"), value: formatDate(createdAt) },
    { label: t("updatedAt"), value: formatDate(updatedAt) },
  ];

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
        <Typography
          component="h2"
          sx={{
            px: { xs: 2.25, sm: 3 },
            py: 2,
            bgcolor: "#EDF3E8",
            borderBottom: `1px solid ${SOFT_BORDER}`,
            color: PROFILE_GREEN,
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          {t("farmRecord")}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
            gap: { xs: 2, sm: 2.5 },
            p: { xs: 2.25, sm: 3 },
          }}
        >
          {records.map((record) => (
            <Box key={record.label} sx={{ minWidth: 0 }}>
              <Typography sx={{ color: MUTED_TEXT, fontSize: 11, fontWeight: 600 }}>
                {record.label}
              </Typography>
              <Typography
                sx={{
                  mt: 0.5,
                  color: PROFILE_GREEN,
                  fontSize: 13,
                  fontWeight: 600,
                  overflowWrap: "anywhere",
                }}
              >
                {record.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Stack>
    </Paper>
  );
}
