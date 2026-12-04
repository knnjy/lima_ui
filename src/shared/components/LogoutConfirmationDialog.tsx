import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";

const PROFILE_GREEN = "#193F2D";
const PRIMARY_HOVER = "#163D29";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function LogoutConfirmationDialog({
  open,
  onClose,
  onConfirm,
}: Props) {
  const { t } = useTranslation("account");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="logout-confirmation-title"
      aria-describedby="logout-confirmation-description"
      PaperProps={{
        sx: {
          width: "100%",
          maxWidth: 440,
          borderRadius: 2.5,
          fontFamily: "Inter, sans-serif",
          "& .MuiTypography-root, & .MuiButton-root": {
            fontFamily: "Inter, sans-serif",
          },
        },
      }}
    >
      <DialogTitle id="logout-confirmation-title" sx={{ color: PROFILE_GREEN, fontWeight: 700 }}>
        {t("logoutTitle")}
      </DialogTitle>
      <DialogContent>
        <Typography id="logout-confirmation-description" color="text.secondary">
          {t("logoutBody")}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} sx={{ color: PROFILE_GREEN, textTransform: "none" }}>
          {t("cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          sx={{
            bgcolor: PROFILE_GREEN,
            textTransform: "none",
            "&:hover": { bgcolor: PRIMARY_HOVER },
          }}
        >
          {t("logOut")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
