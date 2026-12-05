import { Alert, Box, Snackbar } from "@mui/material";
import { Outlet } from "react-router-dom";
import { AppBottomNav } from "./components/AppBottomNav";
import { AppSidebar } from "./components/AppSidebar";
import { AppTopBar } from "./components/AppTopBar";
import { useAppLayoutViewModel } from "./useAppLayoutViewModel";
import { LogoutConfirmationDialog } from "../../shared/components/LogoutConfirmationDialog";
import { FloatingChatWidget } from "../../features/chatbot/presentation/components/FloatingChatWidget";
import type { FarmsRepository } from "../../features/farm/model/repositories/FarmsRepository";

interface Props {
  farmsRepository: Pick<FarmsRepository, "getMyFarms">;
}

export function AppLayout({ farmsRepository }: Props) {
  const vm = useAppLayoutViewModel(farmsRepository);

  return (
    <Box
      sx={{
        display: "flex",
        height: "100dvh",
        width: "100vw",
        overflow: "hidden",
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