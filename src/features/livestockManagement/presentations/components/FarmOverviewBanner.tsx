import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import farmImage from "../../../../shared/assets/animal_farm_hero.png";

interface Props {
  imageSrc?: string;
  imageAlt?: string;
  title?: string;
  description?: string;
  titleComponent?: "h1" | "p";
  action?: ReactNode;
  minHeight?: { xs: number; md: number };
  fullBleed?: boolean;
}

export function FarmOverviewBanner({
  imageSrc = farmImage,
  imageAlt = "Cattle, sheep and chickens grazing in a pasture beside a red barn",
  title = "Welcome to your farm",
  description = "Your livestock and their records, all in one place.",
  titleComponent = "p",
  action,
  minHeight = { xs: 138, md: 158 },
  fullBleed = true,
}: Props) {
  return (
    <Box
      component="section"
      aria-label="Farm overview"
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        overflow: "hidden",
        minHeight,
        ...(fullBleed && {
          mx: { xs: -2, md: -4 },
          mt: { xs: -2, md: -4 },
        }),
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, md: 2.5 },
        color: "common.white",
        bgcolor: "primary.dark",
      }}
    >
      <Box
        component="img"
        src={imageSrc}
        alt={imageAlt}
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
            "linear-gradient(90deg, rgba(15, 42, 28, 0.76), rgba(15, 42, 28, 0.18))",
        }}
      />
      <Box
        sx={{
          position: "relative",
          display: "flex",
          width: "100%",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography
            component={titleComponent}
            sx={{
              m: 0,
              fontSize: { xs: 26, sm: 30 },
              lineHeight: 1.15,
              fontWeight: 700,
              letterSpacing: -0.5,
            }}
          >
            {title}
          </Typography>
          <Typography
            sx={{ mt: 0.6, color: "rgba(255,255,255,0.9)", fontSize: 11 }}
          >
            {description}
          </Typography>
        </Box>
        {action && (
          <Box sx={{ alignSelf: { xs: "flex-end", sm: "center" }, flexShrink: 0 }}>
            {action}
          </Box>
        )}
      </Box>
    </Box>
  );
}
