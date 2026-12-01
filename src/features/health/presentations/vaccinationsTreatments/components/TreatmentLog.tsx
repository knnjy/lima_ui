import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { tokens } from "../../../../../shared/theme/tokens";

export function TreatmentLog() {
  return (
    <Paper variant="outlined" sx={{ overflow: "hidden", borderRadius: 2 }}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" component="h2" fontWeight={700}>
          Treatment log
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Recorded care actions
        </Typography>
      </Box>
      <TableContainer>
        <Table aria-label="Treatment records">
          <TableHead
            sx={{
              bgcolor: tokens.colors.background.subtle,
              "& .MuiTableCell-root": {
                color: "text.secondary",
                fontSize: 11,
                fontWeight: 700,
                py: 1.25,
                textTransform: "uppercase",
              },
            }}
          >
            <TableRow>
              <TableCell>Treatment / record</TableCell>
              <TableCell>Related sign</TableCell>
              <TableCell>Status / time</TableCell>
              <TableCell>Recorded by</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                Treatment records are not available in the supplied API
                collection.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
