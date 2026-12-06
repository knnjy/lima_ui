import {
  Alert,
  Box,
  CircularProgress,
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
import type { AnimalVaccinationRecord } from "../../animal/model/entities/Animal";

interface Props {
  subjectName: string;
  subjectType: "animal" | "animal group";
  records: AnimalVaccinationRecord[];
  loading: boolean;
  error?: string | null;
}

function formatVaccinatedOn(value: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    date,
  );
}

export function VaccinationHistoryCard({
  subjectName,
  subjectType,
  records,
  loading,
  error,
}: Props) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 2.5, borderRadius: 3, overflow: "hidden" }}
    >
      <Box
        sx={{
          mx: -2.5,
          mt: -2.5,
          mb: 1.5,
          px: 2.5,
          py: 1.5,
          bgcolor: "primary.main",
          color: "common.white",
        }}
      >
        <Typography
          variant="h6"
          component="h2"
          fontWeight={700}
          color="common.white"
        >
          {subjectName} · Vaccination records
        </Typography>
        <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
          {loading
            ? "Loading vaccination records…"
            : `${records.length} ${records.length === 1 ? "record" : "records"}`}
        </Typography>
      </Box>
      {!loading && error && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {error}
        </Alert>
      )}
      {loading ? (
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          justifyContent="center"
          sx={{ py: 2 }}
        >
          <CircularProgress size={18} />
          <Typography variant="body2" color="text.secondary">
            Loading vaccination records…
          </Typography>
        </Stack>
      ) : records.length === 0 ? (
        !error && (
          <Typography color="text.secondary">
            No vaccination records have been recorded for this {subjectType}.
          </Typography>
        )
      ) : (
        <TableContainer>
          <Table aria-label={`${subjectName} vaccination records`}>
            <TableHead>
              <TableRow>
                <TableCell>Dosage given</TableCell>
                <TableCell>Vaccinated on</TableCell>
                <TableCell>Vaccinator</TableCell>
                <TableCell>Outcome</TableCell>
                <TableCell>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.vaccination_id}>
                  <TableCell>{record.dosage_given ?? "—"}</TableCell>
                  <TableCell>{formatVaccinatedOn(record.vaccinated_on)}</TableCell>
                  <TableCell>{record.vaccinator ?? "—"}</TableCell>
                  <TableCell>{record.outcome ?? "—"}</TableCell>
                  <TableCell>{record.remarks ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Paper>
  );
}
