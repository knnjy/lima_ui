import AddIcon from "@mui/icons-material/Add";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import { Avatar, Button, Paper, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

interface Props {
  hasInvitations: boolean;
  onCreateFarm: () => void;
}

export function EmptyFarmsState({ hasInvitations, onCreateFarm }: Props) {
  const { t } = useTranslation("ui");
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2.5,
        minHeight: 190,
        p: 2.5,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
        textAlign: "center",
        bgcolor: "background.paper",
      }}
    >
      <Avatar sx={{ width: 44, height: 44, bgcolor: "rgba(112, 141, 54, 0.12)", color: "secondary.dark" }}>
        <HomeWorkOutlinedIcon fontSize="medium" />
      </Avatar>
      <Typography variant="subtitle1" component="h2" fontWeight={700} color="primary.dark">
        {t("farm.noFarmsTitle")}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 420 }}>
        {hasInvitations
          ? t("farm.emptyWithInvitation")
          : t("farm.emptyWithoutInvitation")}
      </Typography>
      <Button
        variant="contained"
        size="small"
        startIcon={<AddIcon />}
        onClick={onCreateFarm}
        sx={{ mt: 0.5, px: 2, textTransform: "none", fontWeight: 600 }}
      >
        {t("farm.createFirstFarm")}
      </Button>
    </Paper>
  );
}