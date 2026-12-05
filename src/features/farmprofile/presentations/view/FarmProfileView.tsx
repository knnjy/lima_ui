import { useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../app/layout/useAppLayoutViewModel";
import contentBackground from "../../../dashboard/presentation/assets/dashboard-content-background.png";
import { tokens } from "../../../../shared/theme/tokens";
import type { FarmProfileMember } from "../../model/farmProfilePreview";
import { DangerZoneCard } from "../components/DangerZoneCard";
import { DeleteFarmDialog } from "../components/DeleteFarmDialog";
import { FarmDetailsCard } from "../components/FarmDetailsCard";
import { FarmIntroCard } from "../components/FarmIntroCard";
import { FarmMembersCard } from "../components/FarmMembersCard";
import { FarmRecordCard } from "../components/FarmRecordCard";
import { InviteMemberDialog } from "../components/InviteMemberDialog";
import { RemoveFarmMemberDialog } from "../components/RemoveFarmMemberDialog";
import { useFarmProfileViewModel } from "../viewmodel/useFarmProfileViewModel";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const pageBackgroundSx = {
  mx: { xs: -2, md: -4 },
  mt: { xs: -2, md: -4 },
  minHeight: "100%",
  backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.78), rgba(247, 248, 242, 0.88)), url(${contentBackground})`,
  backgroundPosition: "center",
  backgroundSize: "cover",
  backgroundRepeat: "no-repeat",
};

export function FarmProfileView() {
  const navigate = useNavigate();
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] =
    useState<FarmProfileMember | null>(null);

  const appVm = useOutletContext<AppLayoutViewModel>();
  const isOwner = appVm.permissions.canManageFarmSettings;
  const { farmId } = useParams<"farmId">();
  const vm = useFarmProfileViewModel(farmId ?? "", appVm.farmProfile.name);

  const handleInviteMember = async ({
    email,
    roleId,
  }: {
    email: string;
    roleId: number;
  }) => {
    await vm.inviteMember(email, roleId);
  };

  const handleConfirmRemoveMember = async () => {
    if (!memberToRemove) return;
    const removed = await vm.removeMember(memberToRemove.id);
    if (removed) setMemberToRemove(null);
  };

  const handleConfirmDeleteFarm = async () => {
    const deleted = await vm.confirmDeleteFarm();
    if (deleted) navigate("/home", { replace: true });
  };

  if (vm.isLoading) {
    return (
      <Box sx={pageBackgroundSx}>
        <Stack
          alignItems="center"
          justifyContent="center"
          spacing={1.5}
          sx={{ width: "100%", minHeight: 320 }}
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <CircularProgress size={36} sx={{ color: PROFILE_GREEN }} />
          <Typography sx={{ color: MUTED_TEXT, fontSize: 14, fontWeight: 600 }}>
            Loading farm settings...
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={pageBackgroundSx}>
      <Stack
        spacing={2.5}
        sx={{
          width: "100%",
          maxWidth: 1180,
          mx: "auto",
          p: { xs: 1.5, sm: 2, md: 2.5 },
          fontFamily: tokens.fontFamily.body,
          "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiInputLabel-root, & .MuiFormHelperText-root, & .MuiChip-root": {
            fontFamily: tokens.fontFamily.body,
          },
        }}
      >
        <FarmIntroCard
          name={vm.details.name}
          status={vm.details.status}
          farmId={vm.farm.farmId}
          membersCount={vm.members.length}
          location={[vm.details.city, vm.details.province]
            .filter((part) => part.trim())
            .join(", ")}
        />

        {vm.loadError && (
          <Alert severity="error" role="alert" aria-live="polite">
            {vm.loadError}
          </Alert>
        )}

        {vm.previewMessage && (
          <Alert
            severity="info"
            role="status"
            aria-live="polite"
            onClose={vm.clearPreviewMessage}
            sx={{ borderRadius: "10px" }}
          >
            {vm.previewMessage}
          </Alert>
        )}

        <Snackbar
          open={Boolean(vm.successMessage)}
          autoHideDuration={5000}
          onClose={vm.clearSuccessMessage}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            severity="success"
            role="status"
            onClose={vm.clearSuccessMessage}
            sx={{ width: "100%" }}
          >
            {vm.successMessage}
          </Alert>
        </Snackbar>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              lg: "minmax(0, 1.65fr) minmax(280px, 1fr)",
            },
            gap: 2.5,
            alignItems: "start",
          }}
        >
          <FarmDetailsCard
            details={vm.details}
            onUpdate={vm.updateDetails}
            onSave={vm.saveDetails}
            onCancel={vm.cancelDetails}
          />
          <FarmRecordCard
            farmId={vm.farm.farmId}
            createdBy={vm.farm.createdBy}
            createdAt={vm.farm.createdAt}
            updatedAt={vm.farm.updatedAt}
          />
        </Box>

        <FarmMembersCard
          members={vm.members}
          pendingInvitation={vm.pendingInvitation}
          isOwner={isOwner}
          currentUserId={vm.currentUserId}
          onInvite={() => setInviteDialogOpen(true)}
          onRequestRemoveMember={setMemberToRemove}
          removingMemberId={vm.removingMemberId}
        />

        {isOwner && <DangerZoneCard onDelete={vm.openDeleteDialog} />}

        <RemoveFarmMemberDialog
          open={memberToRemove !== null}
          memberName={memberToRemove?.name ?? ""}
          isRemoving={vm.removingMemberId !== null}
          error={vm.memberRemovalError}
          onClose={() => setMemberToRemove(null)}
          onConfirm={() => void handleConfirmRemoveMember()}
        />

        <DeleteFarmDialog
          open={vm.deleteStep !== null}
          step={vm.deleteStep}
          farmName={vm.details.name}
          farmId={vm.farm.farmId}
          onClose={vm.closeDeleteDialog}
          onContinue={vm.continueDeleteReview}
          isDeleting={vm.isDeletingFarm}
          error={vm.deleteFarmError}
          onConfirm={() => void handleConfirmDeleteFarm()}
        />

        <InviteMemberDialog
          open={inviteDialogOpen}
          onClose={() => setInviteDialogOpen(false)}
          onInvite={handleInviteMember}
        />
      </Stack>
    </Box>
  );
}
