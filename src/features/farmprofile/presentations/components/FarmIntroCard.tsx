import { Avatar, Box, Chip, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";
const TINT = "#EEF3E8";
const ACTIVE_BACKGROUND = "#EAF4E7";
const ACTIVE_TEXT = "#315B36";

interface Props {
  name: string;
  status: string;
}

function initialsFor(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export function FarmIntroCard({ name, status }: Props) {
  const { t } = useTranslation("farmProfile");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderColor: SOFT_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
      >
        <Avatar
          variant="rounded"
          sx={{
            width: 64,
            height: 64,
            bgcolor: TINT,
            color: PROFILE_GREEN,
            borderRadius: "14px",
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          {initialsFor(name)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="h1"
            sx={{
              color: PROFILE_GREEN,
              fontSize: { xs: 24, sm: 28 },
              fontWeight: 700,
              lineHeight: 1.25,
              overflowWrap: "anywhere",
            }}
          >
            {name}
          </Typography>
          <Typography sx={{ mt: 0.5, color: MUTED_TEXT, fontSize: 14, fontWeight: 600 }}>
            {t("farmProfile")}
          </Typography>
          <Typography sx={{ mt: 0.5, color: MUTED_TEXT, fontSize: 13 }}>
            {t("manageFarm")}
          </Typography>
        </Box>
        <Chip
          label={t(status === "Active" ? "active" : "inactive")}
          size="small"
          sx={{
            alignSelf: { xs: "flex-start", sm: "center" },
            bgcolor: ACTIVE_BACKGROUND,
            color: ACTIVE_TEXT,
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
          }}
        />
      </Stack>
    </Paper>
  );
}
