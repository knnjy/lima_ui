
import {
  Avatar,
  Box,
  Button,
  Chip,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { useMemo, useState } from "react";
import type { FarmItem } from "../../model/entities/FarmItem";
import { formatRole } from "../../model/yourFarms.format";

interface Props {
  farms: FarmItem[];
  onOpen: (farmId: string) => void;
}

export function FarmList({ farms, onOpen }: Props) {
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLowerCase();
  const visibleFarms = useMemo(
    () =>
      farms.filter((farm) =>
        `${farm.name} ${formatRole(farm.role)} ${farm.location}`
          .toLowerCase()
          .includes(normalizedSearch),
      ),
    [farms, normalizedSearch],
  );
  const ownedCount = farms.filter((farm) => farm.role === "owner").length;
  const joinedCount = farms.length - ownedCount;

  return (
    <Paper variant="outlined" sx={{ overflow: "hidden", borderRadius: 2.5 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        gap={2}
        sx={{
          p: 2,
          bgcolor: "primary.main",
          color: "common.white",
        }}
      >
        <Box>
          <Typography
            component="h2"
            variant="h6"
            fontWeight={700}
            color="common.white"
          >
            All farms ({farms.length})
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "rgba(255,255,255,0.82)" }}
          >
            {ownedCount} farms you own <Box component="span" sx={{ px: 0.5 }}>·</Box>
            {joinedCount} farms you joined
          </Typography>
        </Box>
        <TextField
          size="small"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your farms"
          aria-label="Search your farms"
          sx={{
            width: { xs: "100%", sm: 250 },
            bgcolor: "common.white",
            borderRadius: 1.5,
            "& .MuiOutlinedInput-root": { borderRadius: 1.5 },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "text.disabled", fontSize: 19 }} />
              </InputAdornment>
            ),
          }}
        />
      </Stack>

      <TableContainer>
        <Table size="small" sx={{ minWidth: 620 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: "rgba(22, 61, 41, 0.035)" }}>
              <TableCell sx={{ py: 1.25, color: "text.secondary", fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>
                Farm
              </TableCell>
              <TableCell sx={{ py: 1.25, color: "text.secondary", fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>
                Your role
              </TableCell>
              <TableCell sx={{ py: 1.25, color: "text.secondary", fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>
                Location
              </TableCell>
              <TableCell align="right" sx={{ py: 1.25, color: "text.secondary", fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleFarms.map((farm) => (
              <TableRow key={farm.id} hover>
                <TableCell sx={{ py: 1.25 }}>
                  <Stack direction="row" alignItems="center" spacing={1.25} minWidth={0}>
                    <Avatar
                      variant="rounded"
                      sx={{
                        width: 34,
                        height: 34,
                        bgcolor: "rgba(112, 141, 54, 0.12)",
                        color: "secondary.dark",
                      }}
                    >
                      <HomeWorkOutlinedIcon fontSize="small" />
                    </Avatar>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {farm.name}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ py: 1.25 }}>
                  <Chip
                    label={formatRole(farm.role)}
                    size="small"
                    sx={{
                      bgcolor: farm.role === "owner" ? "rgba(112, 141, 54, 0.12)" : "grey.100",
                      color: farm.role === "owner" ? "secondary.dark" : "text.secondary",
                      fontSize: 10,
                    }}
                  />
                </TableCell>
                <TableCell sx={{ py: 1.25 }}>
                  <Stack direction="row" alignItems="center" spacing={0.75} color="text.secondary">
                    <LocationOnOutlinedIcon sx={{ fontSize: 16, color: "text.disabled" }} />
                    <Typography variant="caption" noWrap>
                      {farm.location || "—"}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ py: 1.25 }}>
                  <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => onOpen(farm.id)}
                      sx={{ minWidth: 82, textTransform: "none", fontSize: 11 }}
                    >
                      Open farm
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {visibleFarms.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4, color: "text.secondary" }}>
                  {normalizedSearch ? `No farms found for “${search}”.` : "No farms to show."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block", px: 2, py: 1.25, borderTop: 1, borderColor: "divider" }}
      >
        Showing {visibleFarms.length === farms.length ? `all ${farms.length} farms` : `${visibleFarms.length} of ${farms.length} farms`}
      </Typography>
    </Paper>
  );
}
