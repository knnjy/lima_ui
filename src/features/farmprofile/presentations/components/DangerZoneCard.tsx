import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

const DANGER_RED = "#A63026";
const MUTED_TEXT = "#626F60";
const DANGER_HOVER = "#8F2C25";

interface Props {
  onDelete: () => void;
}

export function DangerZoneCard({ onDelete }: Props) {
  const { t } = useTranslation("farmProfile");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.25, sm: 3 },
        borderColor: "#E8BEB7",
        borderRadius: "16px",
        boxShadow: "none",
        bgcolor: "#FFF9F7",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography component="h2" sx={{ color: DANGER_RED, fontSize: 18, fontWeight: 700 }}>
            {t("dangerZone")}
          </Typography>
          <Typography sx={{ mt: 0.5, color: MUTED_TEXT, fontSize: 13 }}>
            {t("dangerDescription")}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<DeleteOutlineIcon />}
          onClick={onDelete}
          sx={{
            minHeight: 46,
            borderRadius: "8px",
            bgcolor: DANGER_RED,
            color: "#FFFFFF",
            fontWeight: 600,
            textTransform: "none",
            "&:hover": {
              bgcolor: DANGER_HOVER,
            },
          }}
        >
          {t("deleteFarm")}
        </Button>
      </Stack>
    </Paper>
  );
}
