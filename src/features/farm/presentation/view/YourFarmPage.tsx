// VIEW (container): connects the ViewModel to the small view components.
// It decides WHAT to show; the child components decide HOW it looks.
// The header and footer come from AccountLayout, so they are not repeated here.
import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import type { YourFarmsDeps } from "../../model/repositories/FarmsRepository";
import { FarmList } from "../components/FarmList";
import { AccountLayout } from "../../../../app/layout/Account";
import { FarmsHeader } from "./FarmsHeader";
import { InvitationsPanel } from "./InvitationPanel";
import { EmptyFarmsState } from "../components/EmptyFarmState";
import { useYourFarmsViewModel } from "../viewmodel/useYourFarmsViewModel";
import FarmCreateView from "./FormView";
import farmDashboardBackground from "../../assets/farm-dashboard-background.png";
import { useTranslation } from "react-i18next";

interface Props {
  deps: YourFarmsDeps;
  userName: string; // from your existing auth state
  profileError?: string | null;
  languagePreferenceError?: string | null;
  onLogout: () => void; // from your existing auth state
}

export function YourFarmsPage({
  deps,
  userName,
  profileError,
  languagePreferenceError,
  onLogout,
}: Props) {
  const { t } = useTranslation("account");
  const vm = useYourFarmsViewModel(deps);

  return (
    <AccountLayout
      onLogout={onLogout}
      footerNote={t("farmFooterNote")}
      backgroundImage={farmDashboardBackground}
    >
      <Box sx={{ width: "100%", maxWidth: 1040, mx: "auto" }}>
        <Stack spacing={2}>
          <FarmsHeader userName={userName} onCreateFarm={vm.showFarmForm} />

          {profileError && <Alert severity="warning">{profileError}</Alert>}
          {languagePreferenceError && (
            <Alert severity="warning">
              {t("languagePreferenceError")} {languagePreferenceError}
            </Alert>
          )}

          {vm.status === "loading" && (
            <Stack direction="row" spacing={2} alignItems="center" role="status">
              <CircularProgress size={20} />
              <Typography>{t("loadingFarms")}</Typography>
            </Stack>
          )}

          {vm.status === "error" && (
            <Alert
              severity="error"
              action={<Button color="inherit" size="small" onClick={vm.retry}>{t("retry")}</Button>}
            >
              {t("loadFarmsError")}
            </Alert>
          )}

          {vm.status === "ready" && (
            <>
              {vm.pendingCount > 0 && (
                <InvitationsPanel
                  invitations={vm.invitations}
                  isOpen={vm.invitationsOpen}
                  actionError={vm.actionError}
                  selectedInvitation={vm.selectedInvitation}
                  isInvitationDetailsLoading={vm.isInvitationDetailsLoading}
                  invitationDetailsError={vm.invitationDetailsError}
                  invitationActionBusy={vm.invitationActionBusy}
                  canAcceptInvitation={vm.canAcceptInvitation}
                  onToggle={vm.toggleInvitations}
                  onSelectInvitation={vm.selectInvitation}
                  onCloseInvitation={vm.closeInvitation}
                  onAccept={vm.acceptInvitation}
                  onDecline={vm.declineInvitation}
                  onAcceptInvitation={vm.acceptInvitationById}
                  onDeclineInvitation={vm.declineInvitationById}
                  isInvitationBusy={vm.isInvitationBusy}
                />
              )}

              {vm.isEmpty ? (
                <EmptyFarmsState hasInvitations={vm.pendingCount > 0} onCreateFarm={vm.showFarmForm} />
              ) : (
                <FarmList
                  farms={vm.farms}
                  onOpen={vm.openFarm}
                />
              )}
            </>
          )}
        </Stack>
      </Box>
      <FarmCreateView
        open={vm.farmFormOpen}
        onClose={vm.hideFarmForm}
        deps={deps}
      />
    </AccountLayout>
  );
}