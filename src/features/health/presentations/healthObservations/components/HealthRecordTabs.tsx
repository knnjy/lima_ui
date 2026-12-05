import { Button, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";

interface Props {
  onVaccinationsClick: () => void;
}

export function HealthRecordTabs({ onVaccinationsClick }: Props) {
  const { t } = useTranslation("ui");
  return (
    <Stack
      direction="row"
      spacing={1}
      role="tablist"
      aria-label={t("health.healthRecordTypes")}
      sx={{ flexWrap: "wrap" }}
    >
      <Button
        role="tab"
        aria-selected
        variant="contained"
        sx={{
          minHeight: 36,
          px: 1.5,
          borderRadius: 1.5,
          fontWeight: 600,
        }}
      >
        {t("health.healthObservationTab")}
      </Button>
      <Button
        role="tab"
        aria-selected={false}
        variant="outlined"
        onClick={onVaccinationsClick}
        sx={{
          minHeight: 36,
          px: 1.5,
          borderRadius: 1.5,
          bgcolor: "background.paper",
          borderColor: "divider",
          color: "primary.main",
        }}
      >
        {t("health.vaccinationsTreatmentsTab")}
      </Button>
    </Stack>
  );
}
