import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { tokens } from "../../../../shared/theme/tokens";

interface Props {
  open: boolean;
  memberName: string;
  isRemoving: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function RemoveFarmMemberDialog({
  open,
  memberName,
  isRemoving,
  error,
  onClose,
  onConfirm,
}: Props) {
  const { t } = useTranslation("farmProfile");

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isRemoving) onClose();
      }}
      aria-labelledby="remove-farm-member-dialog-title"
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          fontFamily: tokens.fontFamily.body,
          "& .MuiTypography-root, & .MuiButton-root": {
            fontFamily: tokens.fontFamily.body,
          },
        },
      }}
    >
      <DialogTitle
        id="remove-farm-member-dialog-title"
        sx={{ color: "#193F2D", fontSize: 20, fontWeight: 700 }}
      >
        {t("removeMemberTitle")}
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ color: "#626F60", fontSize: 14, lineHeight: 1.6 }}>
          {t("confirmRemoveMember", { memberName })}
        </Typography>
        {error && (
          <Alert severity="error" role="alert" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={isRemoving}
          variant="outlined"
          sx={{
            borderColor: "#D9E3D4",
            borderRadius: "8px",
            color: "#193F2D",
            fontWeight: 600,
            textTransform: "none",
          }}
        >
          {t("cancel")}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={isRemoving}
          variant="contained"
          sx={{
            bgcolor: "#B42318",
            borderRadius: "8px",
            fontWeight: 600,
            textTransform: "none",
            "&:hover": { bgcolor: "#912018" },
          }}
        >
          {t(isRemoving ? "removingMember" : "removeMember")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
