import {
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { tokens } from "../../../../../shared/theme/tokens";

const tableHeadSx = {
  bgcolor: tokens.colors.background.subtle,
  "& .MuiTableCell-root": {
    color: "text.secondary",
    fontSize: 11,
    fontWeight: 700,
    py: 1.25,
    textTransform: "uppercase" as const,
  },
};

export function HealthObservationEmptyState() {
  const { t } = useTranslation("ui");
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <Stack sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h6" component="h2" fontWeight={700}>
          {t("health.observationRecords")}
        </Typography>
      </Stack>
      <TableContainer>
        <Table aria-label={t("health.observationRecords")} sx={{ minWidth: 680 }}>
          <TableHead sx={tableHeadSx}>
            <TableRow>
              <TableCell>{t("health.animalOrGroup")}</TableCell>
              <TableCell>{t("health.severity")}</TableCell>
              <TableCell>{t("health.status")}</TableCell>
              <TableCell>{t("health.affected")}</TableCell>
              <TableCell>{t("health.symptomStart")}</TableCell>
              <TableCell>{t("health.observedAt")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                {t("health.noObservationsYet")}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
