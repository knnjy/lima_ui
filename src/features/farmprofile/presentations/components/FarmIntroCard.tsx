import { Avatar, Box, Chip, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import farmImage from "../../../../shared/assets/farm-settings-header.png";

const PROFILE_GREEN = "#193F2D";

interface Props {
  name: string;
  status: string;
  farmId: string;
  membersCount: number;
  location: string;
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

export function FarmIntroCard({
  name,
  status,
  farmId,
  membersCount,
  location,
}: Props) {
  const { t } = useTranslation("farmProfile");
  const isActive = status.toLowerCase() === "active";
  const metadata = [
    { label: t("farmId"), value: farmId || "N/A" },
    {
      label: t("farmMembers"),
      value: t("membersCount", { count: membersCount }),
    },
    { label: t("location"), value: location || "N/A" },
  ];

  return (
    <Paper
      variant="outlined"
      sx={{
        position: "relative",
        overflow: "hidden",
        borderColor: "#D9E3D4",
        borderRadius: "18px",
        boxShadow: "none",
        color: "#FFFFFF",
        backgroundColor: PROFILE_GREEN,
        backgroundImage: `linear-gradient(90deg, rgba(14, 35, 23, 0.88) 0%, rgba(14, 35, 23, 0.72) 54%, rgba(14, 35, 23, 0.35) 100%), url("${farmImage}")`,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <Stack
        spacing={3}
        sx={{
          position: "relative",
          zIndex: 1,
          justifyContent: "space-between",
          minHeight: { xs: 250, sm: 220 },
          p: { xs: 2.5, sm: 3.5 },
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
              width: 62,
              height: 62,
              bgcolor: "rgba(255,255,255,0.93)",
              color: PROFILE_GREEN,
              borderRadius: "14px",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            {initialsFor(name)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1}
            >
              <Typography
                component="h1"
                sx={{
                  color: "#FFFFFF",
                  fontSize: { xs: 24, sm: 28 },
                  fontWeight: 700,
                  lineHeight: 1.25,
                  overflowWrap: "anywhere",
                }}
              >
                {name}
              </Typography>
              <Chip
                label={status}
                size="small"
                sx={{
                  bgcolor: isActive
                    ? "rgba(218, 241, 216, 0.96)"
                    : "rgba(255, 232, 224, 0.96)",
                  color: isActive ? "#285C34" : "#8B352A",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              />
            </Stack>
            <Typography sx={{ mt: 0.75, color: "rgba(255,255,255,0.9)", fontSize: 14 }}>
              {t("farmProfile")} · {t("manageFarm")}
            </Typography>
          </Box>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(3, minmax(0, 1fr))",
            },
            gap: { xs: 1.25, sm: 2 },
          }}
        >
          {metadata.map((item) => (
            <Box
              key={item.label}
              sx={{
                minWidth: 0,
                pl: { xs: 0, sm: 2 },
                borderLeft: { xs: "none", sm: "1px solid rgba(255,255,255,0.3)" },
              }}
            >
              <Typography
                sx={{
                  color: "rgba(255,255,255,0.76)",
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {item.label}
              </Typography>
              <Typography
                sx={{
                  mt: 0.4,
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 600,
                  overflowWrap: "anywhere",
                }}
              >
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Stack>
    </Paper>
  );
}
