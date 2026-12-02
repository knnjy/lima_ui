import { Button, Stack } from "@mui/material";

interface Props {
  onObservationsClick: () => void;
}

export function HealthRecordTabs({ onObservationsClick }: Props) {
  return (
    <Stack
      direction="row"
      spacing={1}
      role="tablist"
      aria-label="Health record types"
      sx={{ flexWrap: "wrap" }}
    >
      <Button
        role="tab"
        aria-selected={false}
        variant="outlined"
        onClick={onObservationsClick}
        sx={{
          minHeight: 36,
          px: 1.5,
          borderRadius: 1.5,
          bgcolor: "background.paper",
          borderColor: "divider",
          color: "primary.main",
        }}
      >
        Health observation
      </Button>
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
        Vaccinations &amp; treatments
      </Button>
    </Stack>
  );
}
