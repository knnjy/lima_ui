import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Alert, Typography } from "@mui/material";
import { tokens } from "../../../../../shared/theme/tokens";

export function ScheduleGuidance() {
  return (
    <Alert
      icon={<InfoOutlinedIcon />}
      severity="info"
      sx={{
        bgcolor: tokens.colors.background.subtle,
        border: "1px solid",
        borderColor: "divider",
        color: "text.primary",
        "& .MuiAlert-icon": { color: "secondary.dark" },
      }}
    >
      <Typography variant="subtitle2" fontWeight={700}>
        Schedule versus administration
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        A scheduled vaccine is not a completed dose. Keep the due date, planned
        vaccine, dose, interval, and schedule status in the plan. Record the
        actual vaccinator, dose given, outcome, and remarks only after
        administration. A treatment can link to its observation, symptom, and
        vaccine schedule when applicable.
      </Typography>
    </Alert>
  );
}
