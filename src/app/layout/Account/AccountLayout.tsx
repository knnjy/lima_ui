// LAYOUT: the frame shared by account-level pages (header, content area, footer).
// Pages only pass their content as `children`, so they never repeat the header or footer.
import { Alert, Box, Snackbar } from "@mui/material";
import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LogoutConfirmationDialog } from "../../../shared/components/LogoutConfirmationDialog";
import { AccountHeader } from "./AccountHeader";
import { AccountFooter } from "./AccountFooter";

interface Props {
  onLogout: () => void | Promise<void>;
  helpHref?: string;
  footerNote?: ReactNode;
  backgroundImage?: string;
  floatingWindow?: boolean;
  children: ReactNode;
}

export function AccountLayout({
  onLogout,
  helpHref = "/help",
  footerNote,
  backgroundImage,
  floatingWindow = false,
  children,
}: Props) {
  const { t } = useTranslation("account");
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const confirmLogout = async () => {
    setLogoutConfirmOpen(false);
    setLogoutError(null);
    try {
      await onLogout();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : t("logoutError"),
      );
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        p: floatingWindow ? { xs: 0, sm: 1.5, md: 2 } : 0,
        bgcolor: floatingWindow ? "#19271D" : "background.default",
        position: "relative",
        isolation: "isolate",
        "&::before": backgroundImage
          ? {
              content: '""',
              position: "absolute",
              inset: -8,
              zIndex: -1,
              pointerEvents: "none",
              backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.48), rgba(247, 248, 242, 0.48)), url("${backgroundImage}")`,
              backgroundPosition: "center",
              backgroundSize: "cover",
              filter: "blur(3px)",
            }
          : undefined,
        "& > header, & > main, & > footer": {
          position: "relative",
          zIndex: 1,
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          minWidth: 0,
          overflow: floatingWindow ? "hidden" : "visible",
          borderRadius: floatingWindow ? { xs: 0, sm: 2, md: 2.5 } : 0,
          boxShadow: floatingWindow
            ? "0 20px 56px rgba(11, 25, 16, 0.42), 0 4px 14px rgba(11, 25, 16, 0.22)"
            : "none",
          bgcolor: backgroundImage ? "transparent" : "background.default",
        }}
      >
        <AccountHeader
          helpHref={helpHref}
          onLogout={() => setLogoutConfirmOpen(true)}
        />

        <Box
          component="main"
          sx={{
            flex: 1,
            minHeight: 0,
            pt: 5,
            pb: { xs: 4, md: 6 },
            px: { xs: 3, md: 12 },
            overflowY: floatingWindow ? "auto" : "visible",
          }}
        >
          {children}
        </Box>

        {footerNote && <AccountFooter>{footerNote}</AccountFooter>}
      </Box>

      <LogoutConfirmationDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={() => void confirmLogout()}
      />
      <Snackbar
        open={Boolean(logoutError)}
        autoHideDuration={6000}
        onClose={() => setLogoutError(null)}
      >
        <Alert severity="error" onClose={() => setLogoutError(null)}>
          {logoutError}
        </Alert>
      </Snackbar>
    </Box>
  );
}