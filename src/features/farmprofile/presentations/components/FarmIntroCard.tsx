import { Avatar, Box, Chip, Paper, Stack, Typography } from "@mui/material";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";
const TINT = "#EEF3E8";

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
            Farm profile
          </Typography>
          <Typography sx={{ mt: 0.5, color: MUTED_TEXT, fontSize: 13 }}>
            Manage the details and members for this farm.
          </Typography>
        </Box>
        <Chip
          label={status}
          size="small"
          sx={{
            alignSelf: { xs: "flex-start", sm: "center" },
            bgcolor: "#EAF4E7",
            color: "#315B36",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
          }}
        />
      </Stack>
    </Paper>
  );
}
