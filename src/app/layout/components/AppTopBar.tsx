import {
  ArrowForward as ArrowForwardIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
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
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { WorkspaceBar } from "../../../shared/components/WorkspaceBar";
import type { AppLayoutViewModel } from "../useAppLayoutViewModel";

const farmInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export function AppTopBar({ vm }: { vm: AppLayoutViewModel }) {
  const { pathname } = useLocation();
  const { t } = useTranslation("userProfile");
  const { t: tUi } = useTranslation("ui");
  const currentFarm = vm.farms.find((farm) => farm.id === vm.farmId);
  const otherFarms = vm.farms.filter((farm) => farm.id !== vm.farmId);
  const isUserProfile = pathname.endsWith("/settings/profile");

  const renderFarmItem = (
    farm: (typeof vm.farms)[number],
    isCurrentFarm: boolean,
  ) => (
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
              ? tUi("shell.currentFarm")
            : farm.role === "owner"
                ? tUi("shell.farmOwner")
              : farm.role === "worker"
                  ? tUi("shell.farmWorker")
                  : tUi("shell.unknownRole")}
        </Typography>
      </Box>
    </MenuItem>
  );

  return (
    <>
      <WorkspaceBar
        breadcrumb={isUserProfile ? t("profileBreadcrumb") : vm.breadcrumb}
        profile={{
          name: vm.currentUser.name,
          initials: vm.currentUser.initials,
          role: vm.currentUser.role,
          photoUrl: vm.currentUser.photoUrl,
        }}
        profileHref={
          vm.farmId
            ? `/farms/${vm.farmId}/settings/profile`
            : "/profile"
        }
        backHref={isUserProfile ? "/home" : undefined}
        backLabel={isUserProfile ? t("yourFarms") : undefined}
      />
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
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 1, pb: 0.75 }}
        >
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "text.primary" }}>
            {tUi("shell.yourFarms")}
          </Typography>
          <IconButton
            size="small"
            aria-label={tUi("shell.closeFarmList")}
            onClick={vm.closeFarmMenu}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Stack>
        <Divider />
        {vm.farmListLoading ? (
          <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 1.5, py: 2 }}>
            <CircularProgress size={16} />
            <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
              {tUi("shell.loadingFarms")}
            </Typography>
          </Stack>
        ) : vm.farmListError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void vm.loadFarms()}
              >
                {tUi("common.retry")}
              </Button>
            }
            sx={{ my: 1, fontSize: 11, alignItems: "center" }}
          >
            {vm.farmListError}
          </Alert>
        ) : (
          <>
            {currentFarm && renderFarmItem(currentFarm, true)}
            {otherFarms.length > 0 && (
              <Typography
                sx={{
                  px: 1,
                  pt: 1.25,
                  pb: 0.5,
                  color: "text.secondary",
                  fontSize: 9,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                {tUi("shell.otherFarms")}
              </Typography>
            )}
            {otherFarms.map((farm) => renderFarmItem(farm, false))}
            {vm.farms.length === 0 && (
              <Typography
                sx={{ px: 1.5, py: 2, fontSize: 11, color: "text.secondary" }}
              >
                {tUi("shell.noFarms")}
              </Typography>
            )}
          </>
        )}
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
          {tUi("shell.viewAllFarms")}
        </Button>
      </Menu>
    </>
  );
}
