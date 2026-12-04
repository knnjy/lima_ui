import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#E1E7DC";
const DANGER_RED = "#A9342B";

interface Props {
  open: boolean;
  step: 1 | 2 | null;
  farmName: string;
  farmId: string;
  onClose: () => void;
  onContinue: () => void;
  onConfirm: () => void;
}

export function DeleteFarmDialog({
  open,
  step,
  farmName,
  farmId,
  onClose,
  onContinue,
  onConfirm,
}: Props) {
  const isReview = step === 1;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="delete-farm-dialog-title"
      maxWidth={false}
      PaperProps={{
        sx: {
          width: "min(100% - 32px, 600px)",
          maxHeight: "calc(100% - 32px)",
          borderRadius: isReview ? "16px" : "20px",
          overflow: "hidden",
          boxShadow: "0 18px 56px rgba(11, 33, 23, 0.24)",
        },
      }}
      sx={{
        "& .MuiBackdrop-root": { bgcolor: "rgba(11, 33, 23, 0.52)" },
      }}
    >
      {isReview ? (
        <>
          <DialogTitle
            id="delete-farm-dialog-title"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              px: 3,
              py: 2.5,
              color: PROFILE_GREEN,
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            Delete farm
            <IconButton
              onClick={onClose}
              aria-label="Close delete review"
              size="small"
              sx={{ bgcolor: "#EDF2E6", color: MUTED_TEXT, borderRadius: "6px" }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers sx={{ px: 3, py: 2.5 }}>
            <Stack spacing={2.5}>
              <Box sx={{ textAlign: "center" }}>
                <Typography sx={{ color: PROFILE_GREEN, fontSize: 22, fontWeight: 700 }}>
                  {farmName}
                </Typography>
                <Typography sx={{ color: MUTED_TEXT, fontSize: 12 }}>
                  Farm ID: {farmId} · Step 1 of 2
                </Typography>
              </Box>
              <Box
                sx={{
                  px: 2,
                  py: 1.75,
                  border: "1px solid #E8D49B",
                  borderRadius: "8px",
                  bgcolor: "#FFF8E8",
                }}
              >
                <Typography sx={{ color: "#79530E", fontSize: 14, fontWeight: 600 }}>
                  Read this before continuing
                </Typography>
                <Typography sx={{ mt: 0.75, color: "#79530E", fontSize: 14, lineHeight: 1.55 }}>
                  This is a hard delete. All data belonging to this farm will be permanently deleted, not just hidden.
                </Typography>
              </Box>
              <Stack spacing={0.75}>
                <Typography sx={{ color: PROFILE_GREEN, fontSize: 14, fontWeight: 600 }}>
                  The following will be deleted:
                </Typography>
                {[
                  "Farm profile, location, settings and activity history.",
                  "All livestock records, animal groups and life events.",
                  "All health observations, treatments, vaccinations and medicine records.",
                  "Farm memberships and invitations. Members will lose access to this farm.",
                  "All other data belonging to this farm.",
                ].map((item) => (
                  <Typography key={item} sx={{ color: MUTED_TEXT, fontSize: 14, lineHeight: 1.55 }}>
                    • {item}
                  </Typography>
                ))}
              </Stack>
              <Typography sx={{ color: PROFILE_GREEN, fontSize: 13, fontWeight: 500, lineHeight: 1.55 }}>
                Deleted data cannot be recovered. Your LiMa account and other farms will not be deleted.
              </Typography>
            </Stack>
          </DialogContent>
          <DialogActions
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "stretch",
              gap: 1,
              px: 3,
              py: 2.5,
              bgcolor: "#F7F8F2",
            }}
          >
            <Button
              onClick={onContinue}
              variant="outlined"
              sx={{
                minHeight: 46,
                borderColor: SOFT_BORDER,
                borderRadius: "7px",
                color: PROFILE_GREEN,
                fontSize: 14,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              I have read and understand these effects
            </Button>
            <Button
              onClick={onClose}
              sx={{
                minHeight: 44,
                borderRadius: "7px",
                color: PROFILE_GREEN,
                fontSize: 14,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              Cancel
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle
            id="delete-farm-dialog-title"
            sx={{ px: 4, pt: 4, pb: 0, color: DANGER_RED, fontSize: 12, fontWeight: 600 }}
          >
            FINAL CONFIRMATION · 2 OF 2
          </DialogTitle>
          <DialogContent sx={{ px: 4, pt: 1.5, pb: 0, overflowY: "auto" }}>
            <Stack spacing={2.5}>
              <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 26, fontWeight: 700, lineHeight: 1.3 }}>
                Permanently delete {farmName}?
              </Typography>
              <Typography sx={{ color: MUTED_TEXT, fontSize: 14, lineHeight: 1.6 }}>
                All data belonging to {farmName} will be permanently deleted, including farm details, livestock and health records, memberships and invitations.
              </Typography>
              <Box sx={{ px: 2, py: 1.75, borderRadius: "8px", bgcolor: "#FFF1EE" }}>
                <Typography sx={{ color: "#9E3027", fontSize: 14, fontWeight: 600 }}>
                  This cannot be undone or recovered.
                </Typography>
                <Typography sx={{ mt: 0.5, color: "#75443F", fontSize: 13 }}>
                  Your LiMa account and other farms will not be deleted.
                </Typography>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions
            sx={{
              justifyContent: "flex-end",
              gap: 1.5,
              px: 4,
              pt: 2.5,
              pb: 4,
              flexWrap: "wrap",
            }}
          >
            <Button
              onClick={onClose}
              variant="outlined"
              sx={{
                minHeight: 48,
                borderColor: SOFT_BORDER,
                borderRadius: "7px",
                color: PROFILE_GREEN,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              variant="contained"
              sx={{
                minHeight: 48,
                bgcolor: DANGER_RED,
                borderRadius: "7px",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { bgcolor: "#8F2C25" },
              }}
            >
              Delete farm permanently
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
