import { Alert, Box, Button, Snackbar } from "@mui/material";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation("account");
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
            {vm.languagePreferenceLoading ? (
              <Alert severity="info">{t("loadingLanguagePreference")}</Alert>
            ) : vm.farmListLoading ? (
              <Alert severity="info">{t("checkingFarmMembership")}</Alert>
            ) : vm.farmListError ? (
              <Alert severity="error">
                {t("farmMembershipLoadError")} {vm.farmListError}
              </Alert>
            ) : !vm.currentFarmRole ? (
              <Navigate to="/home" replace />
            ) : vm.currentFarmRole === "unknown" ? (
              <Alert severity="warning">{t("unknownFarmRole")}</Alert>
            ) : (
              <>
                {vm.languagePreferenceError && (
                  <Alert
                    severity="warning"
                    sx={{ mb: 2 }}
                    action={
                      <Button
                        color="inherit"
                        size="small"
                        onClick={() => void vm.loadLanguagePreference()}
                      >
                        {t("retry")}
                      </Button>
                    }
                  >
                    {t("languagePreferenceError")} {vm.languagePreferenceError}
                  </Alert>
                )}
                <Outlet context={vm} />
              </>
            )}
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