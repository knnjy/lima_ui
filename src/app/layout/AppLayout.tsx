import { Alert, Box, Snackbar } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom";
import { AppBottomNav } from "./components/AppBottomNav";
import { AppSidebar } from "./components/AppSidebar";
import { AppTopBar } from "./components/AppTopBar";
import { useAppLayoutViewModel } from "./useAppLayoutViewModel";
import { LogoutConfirmationDialog } from "../../shared/components/LogoutConfirmationDialog";
import { FloatingChatWidget } from "../../features/chatbot/presentation/components/FloatingChatWidget";
import type { FarmsRepository } from "../../features/farm/model/repositories/FarmsRepository";
import dashboardBackdrop from "../../features/dashboard/presentation/assets/dashboard-content-background.png";

interface Props {
  farmsRepository: Pick<FarmsRepository, "getMyFarms">;
}

export function AppLayout({ farmsRepository }: Props) {
  const vm = useAppLayoutViewModel(farmsRepository);
  const { pathname } = useLocation();
  const isFarmWorkspace = pathname.startsWith("/farms/");

  return (
    <Box
      sx={{
        position: "relative",
        display: "flex",
        height: "100dvh",
        width: "100vw",
        overflow: "hidden",
        p: isFarmWorkspace ? { xs: 0, sm: 1.5, md: 2 } : 0,
        bgcolor: isFarmWorkspace ? "#19271D" : "background.default",
        backgroundImage: isFarmWorkspace ? `url(${dashboardBackdrop})` : "none",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          overflow: "hidden",
          borderRadius: isFarmWorkspace ? { xs: 0, sm: 2, md: 2.5 } : 0,
          boxShadow: isFarmWorkspace ? "0 16px 48px rgba(11, 25, 16, 0.3)" : "none",
          bgcolor: "background.default",
        }}
      >
        <AppSidebar vm={vm} />
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            height: "100%",
          }}
        >
          <AppTopBar vm={vm} />
          <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 4 }, overflow: "auto" }}>
            <Outlet context={vm} />
          </Box>
          <AppBottomNav vm={vm} />
        </Box>
      </Box>
      <Snackbar
        open={Boolean(vm.logoutError)}
        autoHideDuration={6000}
        onClose={vm.clearLogoutError}
      >
        <Alert severity="error" onClose={vm.clearLogoutError}>
          {vm.logoutError}
        </Alert>
      </Snackbar>
      <LogoutConfirmationDialog
        open={vm.logoutConfirmOpen}
        onClose={vm.cancelLogout}
        onConfirm={() => void vm.confirmLogout()}
      />
      <FloatingChatWidget />
    </Box>
  );
}