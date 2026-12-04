import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";
import { FarmDetailsCard } from "../components/FarmDetailsCard";
import { FarmIntroCard } from "../components/FarmIntroCard";
import { FarmMembersCard } from "../components/FarmMembersCard";
import { FarmRecordCard } from "../components/FarmRecordCard";
import { DangerZoneCard } from "../components/DangerZoneCard";
import { DeleteFarmDialog } from "../components/DeleteFarmDialog";
import { useFarmProfileViewModel } from "../viewmodel/useFarmProfileViewModel";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";

export function FarmProfileView() {
  const isOwner = true;
  const vm = useFarmProfileViewModel();

  return (
    <Stack spacing={2.5} sx={{ width: "100%", maxWidth: 1040, mx: "auto" }}>
      <FarmIntroCard name={vm.details.name} status={vm.details.status} />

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

      <FarmDetailsCard details={vm.details} onUpdate={vm.updateDetails} />
      <FarmRecordCard
        farmId={vm.farm.farmId}
        createdBy={vm.farm.createdBy}
        createdAt={vm.farm.createdAt}
        updatedAt={vm.farm.updatedAt}
      />
      <FarmMembersCard
        members={vm.members}
        pendingInvitation={vm.pendingInvitation}
        isOwner={isOwner}
        onInvite={vm.showPreviewMessage}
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
            Changes apply to everyone in this farm.
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.25 }}>
            <Button
              onClick={vm.showPreviewMessage}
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
              Cancel
            </Button>
            <Button
              onClick={vm.showPreviewMessage}
              variant="contained"
              sx={{
                minHeight: 46,
                borderRadius: "8px",
                bgcolor: PROFILE_GREEN,
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { bgcolor: "#163D29" },
              }}
            >
              Save changes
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
    </Stack>
  );
}
