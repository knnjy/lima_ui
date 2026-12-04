
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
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
import { useFarmProfileViewModel } from "../viewmodel/useFarmProfileViewModel";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";

export function FarmProfileView() {
  const { t } = useTranslation("farmProfile");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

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
      />

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2, sm: 2.5 },
          borderColor: SOFT_BORDER,
          borderRadius: "16px",
          boxShadow: "none",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "stretch", sm: "center" }}
          justifyContent="space-between"
          spacing={2}
        >
          <Typography sx={{ color: MUTED_TEXT, fontSize: 13 }}>
            {t("changesApplyToEveryone")}
          </Typography>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.25 }}>
            <Button
              onClick={vm.cancelDetails}
              variant="outlined"
              sx={{
                minHeight: 46,
                borderColor: SOFT_BORDER,
                borderRadius: "8px",
                color: PROFILE_GREEN,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              {t("cancel")}
            </Button>

            <Button
              onClick={() => void vm.saveDetails()}
              variant="contained"
              sx={{
                minHeight: 46,
                borderRadius: "8px",
                bgcolor: PROFILE_GREEN,
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { bgcolor: tokens.colors.primary.main },
              }}
            >
              {t("saveChanges")}
            </Button>
          </Box>
        </Stack>
      </Paper>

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
