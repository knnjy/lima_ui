import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import farmImage from "../assets/dashboard-overview-header.png";

interface Props {
  farmName: string;
}

export function DashboardOverviewBanner({ farmName }: Props) {
  const { t } = useTranslation("ui");
  return (
    <Box
      component="section"
      aria-label={t("shell.farmOverview")}
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        minHeight: { xs: 126, md: 142 },
        overflow: "hidden",
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, md: 2.5 },
        color: "common.white",
        bgcolor: "primary.dark",
      }}
    >
      <Box
        component="img"
        src={farmImage}
        alt=""
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 53%",
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(15, 42, 28, 0.82) 0%, rgba(15, 42, 28, 0.54) 48%, rgba(15, 42, 28, 0.12) 100%)",
        }}
      />
      <Box sx={{ position: "relative" }}>
        <Typography
          component="h1"
          sx={{
            m: 0,
            fontSize: { xs: 26, sm: 30 },
            lineHeight: 1.15,
            fontWeight: 700,
            letterSpacing: -0.5,
          }}
        >
          {t("dashboard.overview")}
        </Typography>
        <Typography sx={{ mt: 0.6, color: "rgba(255,255,255,0.9)", fontSize: 11 }}>
          {farmName} · {t("dashboard.livestockCareOverview")}
        </Typography>
      </Box>
    </Box>
  );
}
