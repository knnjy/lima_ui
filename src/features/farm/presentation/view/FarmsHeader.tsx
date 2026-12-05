import AddIcon from "@mui/icons-material/Add";
import { Button, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

interface Props {
  userName: string;
  onCreateFarm: () => void;
}

export function FarmsHeader({ userName, onCreateFarm }: Props) {
  const { t } = useTranslation("ui");
  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      alignItems="center"
      justifyContent="space-between"
      gap={2}
    >
      <div>
        <Typography variant="h4" component="h1" fontWeight={700} color="primary.dark" gutterBottom>
          {t("farm.welcomeBack")}, {userName}!
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("farm.farmsIntro")}
        </Typography>
      </div>
      <Button
        variant="contained"
        size="small"
        startIcon={<AddIcon />}
        onClick={onCreateFarm}
        sx={{ px: 2, py: 1, borderRadius: 1.5, textTransform: "none", fontWeight: 600 }}
      >
        {t("farm.createFarm")}
      </Button>
    </Stack>
  );
}