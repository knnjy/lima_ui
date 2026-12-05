
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useOutletContext, useParams } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../app/layout/useAppLayoutViewModel";
import { tokens } from "../../../../shared/theme/tokens";
import { FarmDetailsCard } from "../components/FarmDetailsCard";
import { FarmIntroCard } from "../components/FarmIntroCard";
import { FarmMembersCard } from "../components/FarmMembersCard";
import { DangerZoneCard } from "../components/DangerZoneCard";
import { DeleteFarmDialog } from "../components/DeleteFarmDialog";
import { InviteMemberDialog } from "../components/InviteMemberDialog";
import { RemoveFarmMemberDialog } from "../components/RemoveFarmMemberDialog";
import { useFarmProfileViewModel } from "../viewmodel/useFarmProfileViewModel";
import type { FarmProfileMember } from "../../model/farmProfilePreview";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";

export function FarmProfileView() {
  const { t } = useTranslation("farmProfile");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] =
    useState<FarmProfileMember | null>(null);

  const isOwner = true;
  const appVm = useOutletContext<AppLayoutViewModel>();
  const { farmId } = useParams<"farmId">();

  const vm = useFarmProfileViewModel(
    farmId ?? "",
    appVm.farmProfile.name
  );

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

  if (vm.isLoading) {
    return (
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
    );
  }

  return (
    <Stack
      spacing={2.5}
      sx={{
        width: "100%",
        maxWidth: 1040,
        mx: "auto",
        fontFamily: tokens.fontFamily.body,
        "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiInputLabel-root, & .MuiFormHelperText-root, & .MuiChip-root": {
          fontFamily: tokens.fontFamily.body,
        },
      }}
    >
      <FarmIntroCard name={vm.details.name} status={vm.details.status} />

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

      <FarmDetailsCard
        details={vm.details}
        createdAt={vm.farm.createdAt}
        updatedAt={vm.farm.updatedAt}
        onUpdate={vm.updateDetails}
        onSave={vm.saveDetails}
        onCancel={vm.cancelDetails}
      />

      <FarmMembersCard
        members={vm.members}
        pendingInvitation={vm.pendingInvitation}
        isOwner={isOwner}
        currentUserId={vm.currentUserId}
        onInvite={() => setInviteDialogOpen(true)}
        onRequestRemoveMember={setMemberToRemove}
        removingMemberId={vm.removingMemberId}
      />

      <RemoveFarmMemberDialog
        open={memberToRemove !== null}
        memberName={memberToRemove?.name ?? ""}
        isRemoving={vm.removingMemberId !== null}
        error={vm.memberRemovalError}
        onClose={() => setMemberToRemove(null)}
        onConfirm={() => void handleConfirmRemoveMember()}
      />

      {isOwner && <DangerZoneCard onDelete={vm.openDeleteDialog} />}

      <DeleteFarmDialog
        open={vm.deleteStep !== null}
        step={vm.deleteStep}
        farmName={vm.details.name}
        farmId={vm.farm.farmId}
        onClose={vm.closeDeleteDialog}
        onContinue={vm.continueDeleteReview}
        onConfirm={vm.confirmDeletePreview}
      />

      <InviteMemberDialog
        open={inviteDialogOpen}
        onClose={() => setInviteDialogOpen(false)}
        onInvite={handleInviteMember}
      />
    </Stack>
  );
}
