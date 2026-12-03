import {
  ArrowForward as ArrowForwardIcon,
  Close as CloseIcon,
  NotificationsOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import type { AppLayoutViewModel } from "../useAppLayoutViewModel";

const farmInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export function AppTopBar({ vm }: { vm: AppLayoutViewModel }) {
  const currentFarm = vm.farms.find((farm) => farm.id === vm.farmId);
  const otherFarms = vm.farms.filter((farm) => farm.id !== vm.farmId);

  const renderFarmItem = (farm: (typeof vm.farms)[number], isCurrentFarm: boolean) => (
    <MenuItem
      key={farm.id}
      selected={isCurrentFarm}
      onClick={() => vm.selectFarm(farm.id)}
      aria-current={isCurrentFarm ? "page" : undefined}
      sx={{
        minHeight: 48,
        mb: 0.25,
        px: 1,
        borderRadius: 1.25,
        "&.Mui-selected": { bgcolor: "background.subtle" },
        "&.Mui-selected:hover": { bgcolor: "background.subtle" },
      }}
    >
      <Avatar
        variant="rounded"
        sx={{
          width: 28,
          height: 28,
          mr: 1.25,
          bgcolor: "background.subtle",
          color: "primary.main",
          fontSize: 9,
          fontWeight: 700,
        }}
      >
        {farmInitials(farm.name)}
      </Avatar>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography noWrap sx={{ fontSize: 11, fontWeight: 600, color: "text.primary" }}>
          {farm.name}
        </Typography>
        <Typography sx={{ fontSize: 9, color: "text.secondary" }}>
          {isCurrentFarm
            ? "Current farm"
            : farm.role === "owner"
              ? "Farm owner"
              : "Farm worker"}
        </Typography>
      </Box>
    </MenuItem>
  );

  return (
    <Box
      component="header"
      sx={{
        height: 66,
        minHeight: 66,
        px: { xs: 1.5, md: 2.5 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        bgcolor: "background.paper",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Stack direction="row" alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant="body2"
          noWrap
          sx={{ fontWeight: 500, fontSize: 11, color: "text.primary", minWidth: 0 }}
        >
          {vm.breadcrumb}
        </Typography>
      </Stack>
      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, md: 2.5 } }}>
        <IconButton
          size="small"
          onClick={vm.clearNotifications}
          aria-label="Notifications"
          sx={{ position: "relative" }}
        >
          <Badge
            variant="dot"
            invisible={!vm.hasNotifications}
            sx={{
              "& .MuiBadge-badge": {
                bgcolor: "#A5772D",
                width: 6,
                height: 6,
                minWidth: 6,
                top: 6,
                right: 6,
              },
            }}
          >
            <NotificationsOutlined sx={{ color: "primary.main", fontSize: 22 }} />
          </Badge>
        </IconButton>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: "#D9E4C3",
              color: "primary.main",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {vm.currentUser.initials}
          </Avatar>
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Typography
              sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4, color: "text.primary" }}
            >
              {vm.currentUser.firstName} {vm.currentUser.lastName}
            </Typography>
            <Typography sx={{ fontSize: 11, color: "text.secondary", lineHeight: 1.3 }}>
              {vm.currentUser.role}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Menu
        anchorEl={vm.farmMenuAnchor}
        open={Boolean(vm.farmMenuAnchor)}
        onClose={vm.closeFarmMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{
          sx: {
            width: 310,
            maxWidth: "calc(100vw - 24px)",
            mt: 1,
            p: 1,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            boxShadow: "0 16px 40px rgba(16, 32, 23, 0.18)",
          },
        }}
        slotProps={{
          backdrop: {
            invisible: false,
            sx: { backgroundColor: "rgba(0, 0, 0, 0.76)" },
          },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 1, pb: 0.75 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "text.primary" }}>
            Your farms
          </Typography>
          <IconButton size="small" aria-label="Close farm list" onClick={vm.closeFarmMenu}>
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Stack>
        <Divider />
        {vm.farmListLoading ? (
          <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 1.5, py: 2 }}>
            <CircularProgress size={16} />
            <Typography sx={{ fontSize: 11, color: "text.secondary" }}>Loading farms…</Typography>
          </Stack>
        ) : vm.farmListError ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => void vm.loadFarms()}>
                Retry
              </Button>
            }
            sx={{ my: 1, fontSize: 11, alignItems: "center" }}
          >
            {vm.farmListError}
          </Alert>
        ) : [
          currentFarm ? renderFarmItem(currentFarm, true) : null,
          otherFarms.length > 0 && (
            <Typography
              key="other-farms-heading"
              sx={{ px: 1, pt: 1.25, pb: 0.5, color: "text.secondary", fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}
            >
              Other farms
            </Typography>
          ),
          ...otherFarms.map((farm) => renderFarmItem(farm, false)),
          vm.farms.length === 0 && (
            <Typography key="empty-farms" sx={{ px: 1.5, py: 2, fontSize: 11, color: "text.secondary" }}>
              You don’t have any farms yet.
            </Typography>
          ),
        ]}
        <Divider sx={{ my: 0.75 }} />
        <Button
          fullWidth
          onClick={vm.viewAllFarms}
          endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
          sx={{
            justifyContent: "space-between",
            px: 1.25,
            py: 0.75,
            borderRadius: 1,
            bgcolor: "background.default",
            color: "primary.main",
            fontSize: 10,
            fontWeight: 600,
            textTransform: "none",
          }}
        >
          View all farms
        </Button>
      </Menu>
    </Box>
  );
}
