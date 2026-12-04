
import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const FIELD_BORDER = "#D9E3D4";

export interface InviteMemberData {
  email: string;
  roleId: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onInvite: (data: InviteMemberData) => Promise<void>;
}

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 48,
    borderRadius: "8px",
    fontSize: 14,
    "& fieldset": { borderColor: FIELD_BORDER },
    "&.Mui-focused fieldset": {
      borderColor: PROFILE_GREEN,
    },
  },
  "& .MuiInputLabel-root": {
    color: MUTED_TEXT,
    fontSize: 13,
  },
};

export function InviteMemberDialog({
  open,
  onClose,
  onInvite,
}: Props) {
  const { t } = useTranslation("farmProfile");

  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState(2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEmail("");
    setRoleId(2);
    setError(null);
  };

  const handleClose = () => {
    if (isSubmitting) return;

    resetForm();
    onClose();
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setError("Please enter an email address.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onInvite({
        email: normalizedEmail,
        roleId,
      });

      resetForm();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send the invitation. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: "16px",
          p: { xs: 0.5, sm: 1 },
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle
          sx={{
            color: PROFILE_GREEN,
            fontSize: 20,
            fontWeight: 700,
            pb: 1,
          }}
        >
          Invite a Member
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Typography
              sx={{
                color: MUTED_TEXT,
                fontSize: 14,
              }}
            >
              Invite someone to join your farm by entering
              their email address and selecting their role.
            </Typography>

            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            <TextField
              required
              fullWidth
              type="email"
              label="Email Address"
              placeholder="example@email.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
              disabled={isSubmitting}
              autoComplete="email"
              sx={fieldSx}
            />

            <TextField
              select
              required
              fullWidth
              label="Member Role"
              value={roleId}
              onChange={(event) =>
                setRoleId(Number(event.target.value))
              }
              disabled={isSubmitting}
              sx={fieldSx}
            >
              <MenuItem value={2}>
                Member
              </MenuItem>

            </TextField>

            <Typography
              sx={{
                color: MUTED_TEXT,
                fontSize: 12,
              }}
            >
              The invited person will receive an invitation
              associated with this farm.
            </Typography>
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            pb: 2.5,
            gap: 1,
          }}
        >
          <Button
            onClick={handleClose}
            disabled={isSubmitting}
            variant="outlined"
            sx={{
              minHeight: 44,
              borderColor: FIELD_BORDER,
              color: PROFILE_GREEN,
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            {t("cancel")}
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || !email.trim()}
            sx={{
              minHeight: 44,
              bgcolor: PROFILE_GREEN,
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                bgcolor: "#28563D",
              },
            }}
          >
            {isSubmitting ? "Sending..." : "Send Invitation"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
