import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { useEffect, useState } from "react";

interface Props {
  open: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export default function LogoutConfirmModal({
  open,
  onConfirm,
  onCancel,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setErrorMessage(null);
    }
  }, [open]);

  const confirmLogout = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onConfirm();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't log you out. Please try again.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isSubmitting) {
          onCancel();
        }
      }}
      aria-labelledby="logout-confirm-title"
      aria-describedby="logout-confirm-description"
      PaperProps={{ sx: { borderRadius: 3, width: "100%", maxWidth: 420 } }}
    >
      <DialogTitle id="logout-confirm-title">Log out?</DialogTitle>
      <DialogContent>
        <DialogContentText id="logout-confirm-description">
          Are you sure you want to log out?
        </DialogContentText>
        {errorMessage && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          onClick={() => void confirmLogout()}
          variant="contained"
          color="primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Logging out…" : "Yes, log out"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
