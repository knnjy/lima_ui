import CloseIcon from "@mui/icons-material/Close";
import {
  Alert,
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
import { useTranslation } from "react-i18next";
import { tokens } from "../../../../shared/theme/tokens";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#E1E7DC";
const DANGER_RED = "#A63026";
const CLOSE_BUTTON_BACKGROUND = "#EDF2E6";
const WARNING_BORDER = "#E8D49B";
const WARNING_BACKGROUND = "#FFF8E8";
const WARNING_TEXT = "#79530E";
const FINAL_WARNING_BACKGROUND = "#FFF1EE";
const FINAL_WARNING_TITLE = "#9E3027";
const FINAL_WARNING_TEXT = "#75443F";
const DANGER_HOVER = "#8F2C25";
const DELETE_BACKDROP = "rgba(11, 33, 23, 0.52)";
const DELETE_SHADOW = "0 18px 56px rgba(11, 33, 23, 0.24)";

interface Props {
  open: boolean;
  step: 1 | 2 | null;
  farmName: string;
  farmId: string;
  isDeleting: boolean;
  error: string | null;
  onClose: () => void;
  onContinue: () => void;
  onConfirm: () => void;
}

export function DeleteFarmDialog({
  open,
  step,
  farmName,
  farmId,
  isDeleting,
  error,
  onClose,
  onContinue,
  onConfirm,
}: Props) {
  const { t } = useTranslation("farmProfile");
  const isReview = step === 1;

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isDeleting) onClose();
      }}
      aria-labelledby="delete-farm-dialog-title"
      maxWidth={false}
      PaperProps={{
        sx: {
          width: `min(calc(100% - 32px), ${isReview ? 600 : 560}px)`,
          maxHeight: "calc(100% - 32px)",
          borderRadius: isReview ? "16px" : "20px",
          overflow: "hidden",
          boxShadow: DELETE_SHADOW,
          fontFamily: tokens.fontFamily.body,
          "& .MuiTypography-root, & .MuiButton-root": {
            fontFamily: tokens.fontFamily.body,
          },
        },
      }}
      sx={{
        "& .MuiBackdrop-root": { bgcolor: DELETE_BACKDROP },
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
            {t("reviewTitle")}
            <IconButton
              onClick={onClose}
              aria-label={t("closeReview")}
              size="small"
              disabled={isDeleting}
              sx={{ bgcolor: CLOSE_BUTTON_BACKGROUND, color: MUTED_TEXT, borderRadius: "6px" }}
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
                  {t("stepOne", { farmId })}
                </Typography>
              </Box>
              <Box
                sx={{
                  px: 2,
                  py: 1.75,
                  border: `1px solid ${WARNING_BORDER}`,
                  borderRadius: "8px",
                  bgcolor: WARNING_BACKGROUND,
                }}
              >
                <Typography sx={{ color: WARNING_TEXT, fontSize: 14, fontWeight: 600 }}>
                  {t("readBeforeContinue")}
                </Typography>
                <Typography sx={{ mt: 0.75, color: WARNING_TEXT, fontSize: 14, lineHeight: 1.55 }}>
                    {t("softDeleteWarning")}
                </Typography>
              </Box>
              <Stack spacing={0.75}>
                <Typography sx={{ color: PROFILE_GREEN, fontSize: 14, fontWeight: 600 }}>
                  {t("deletedDataTitle")}
                </Typography>
                {[
                  "deleteFarmProfile",
                  "deleteLivestock",
                  "deleteHealth",
                  "deleteMembers",
                  "deleteOtherData",
                ].map((item) => (
                  <Typography key={item} sx={{ color: MUTED_TEXT, fontSize: 14, lineHeight: 1.55 }}>
                    • {t(item)}
                  </Typography>
                ))}
              </Stack>
              <Typography sx={{ color: PROFILE_GREEN, fontSize: 13, fontWeight: 500, lineHeight: 1.55 }}>
                {t("softDeleteNote")}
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
              bgcolor: tokens.colors.background.default,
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
              {t("acknowledgeDelete")}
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
              {t("cancel")}
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle
            id="delete-farm-dialog-title"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              px: 4,
              pt: 4,
              pb: 0,
              color: DANGER_RED,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {t("finalConfirmation")}
            <IconButton
              onClick={onClose}
              aria-label={t("closeConfirmation")}
              size="small"
              disabled={isDeleting}
              sx={{ bgcolor: CLOSE_BUTTON_BACKGROUND, color: MUTED_TEXT, borderRadius: "6px" }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ px: 4, pt: 1.5, pb: 0, overflowY: "auto" }}>
            <Stack spacing={2.5}>
              {error && <Alert severity="error">{error}</Alert>}
              <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 26, fontWeight: 700, lineHeight: 1.3 }}>
                {t("deactivateFarmQuestion")}
              </Typography>
              <Typography sx={{ color: PROFILE_GREEN, fontSize: 18, fontWeight: 600 }}>
                {farmName}
              </Typography>
              <Typography sx={{ color: MUTED_TEXT, fontSize: 14, lineHeight: 1.6 }}>
                {t("deactivateFarmDescription")}
              </Typography>
              <Box sx={{ px: 2, py: 1.75, borderRadius: "8px", bgcolor: FINAL_WARNING_BACKGROUND }}>
                <Typography sx={{ color: FINAL_WARNING_TITLE, fontSize: 14, fontWeight: 600 }}>
                  {t("farmWillBeDeactivated")}
                </Typography>
                <Typography sx={{ mt: 0.5, color: FINAL_WARNING_TEXT, fontSize: 13 }}>
                  {t("keepOtherFarms")}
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
              disabled={isDeleting}
              sx={{
                minHeight: 48,
                borderColor: SOFT_BORDER,
                borderRadius: "7px",
                color: PROFILE_GREEN,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              {t("cancel")}
            </Button>
            <Button
              onClick={onConfirm}
              variant="contained"
              disabled={isDeleting}
              sx={{
                minHeight: 48,
                bgcolor: DANGER_RED,
                borderRadius: "7px",
                color: "#FFFFFF",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { bgcolor: DANGER_HOVER },
              }}
            >
              {isDeleting ? t("deactivatingFarm") : t("deactivateFarm")}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
