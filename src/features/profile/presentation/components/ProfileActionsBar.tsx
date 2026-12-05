import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { tokens } from "../../../../shared/theme/tokens";

const PROFILE_GREEN = "#193F2D";
const SOFT_BORDER = "#D9E3D4";
const MUTED_TEXT = "#626F60";

interface Props {
  isSaving: boolean;
  onCancel: () => void;
}

export function ProfileActionsBar({ isSaving, onCancel }: Props) {
  const { t } = useTranslation("userProfile");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderColor: SOFT_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Typography sx={{ color: MUTED_TEXT, fontSize: 13 }}>
          {t("saveNote")}
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.25 }}>
          <Button
            type="button"
            variant="outlined"
            onClick={onCancel}
            disabled={isSaving}
            sx={{
              minHeight: 46,
              borderColor: SOFT_BORDER,
              borderRadius: "8px",
              color: PROFILE_GREEN,
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            {t("cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSaving}
            sx={{
              minHeight: 46,
              borderRadius: "8px",
              bgcolor: PROFILE_GREEN,
              fontWeight: 600,
              textTransform: "none",
              "&:hover": { bgcolor: tokens.colors.primary.main },
            }}
          >
            {isSaving ? t("saving") : t("save")}
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
}
