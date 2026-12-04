import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";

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
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="logout-confirmation-title"
      aria-describedby="logout-confirmation-description"
      PaperProps={{ sx: { width: "100%", maxWidth: 440, borderRadius: 2.5 } }}
    >
      <DialogTitle id="logout-confirmation-title" sx={{ color: "#193F2D", fontWeight: 700 }}>
        Log out of LiMa?
      </DialogTitle>
      <DialogContent>
        <Typography id="logout-confirmation-description" color="text.secondary">
          You can sign in again at any time.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} sx={{ color: "#193F2D", textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          sx={{
            bgcolor: "#193F2D",
            textTransform: "none",
            "&:hover": { bgcolor: "#163D29" },
          }}
        >
          Log out
        </Button>
      </DialogActions>
    </Dialog>
  );
}
