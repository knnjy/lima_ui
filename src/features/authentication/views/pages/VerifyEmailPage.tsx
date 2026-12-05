import MarkEmailUnreadOutlinedIcon from "@mui/icons-material/MarkEmailUnreadOutlined";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import { tokens } from "../../../../shared/theme/tokens";
import { BrandName } from "../../../../shared/components/BrandName";
import { SetupProgress } from "../components/SetupProgress";
import {
  isEmailVerified,
  resendVerificationEmail,
} from "../../model/auth_model";

interface RegisterLocationState {
  email?: unknown;
}

export default function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as RegisterLocationState | null;
  const emailFromState = typeof state?.email === "string" ? state.email : "";
  const email = emailFromState || new URLSearchParams(location.search).get("email") || "";
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const continueToHome = async () => {
    setChecking(true);
    setError(null);
    setMessage(null);

    const result = await isEmailVerified(email);

    setChecking(false);
    if (result.error) {
      setError(`We could not check your email status: ${result.error.message}`);
      return;
    }
    if (!result.verified) {
      setError(
        "We could not confirm a verified account for this email. If you already have an account, sign in; otherwise, follow the verification link and try again.",
      );
      return;
    }

    navigate("/home", { replace: true });
  };

  const resendEmail = async () => {
    if (!email) {
      setError("Please return to sign up and enter your email again.");
      return;
    }

    setResending(true);
    setError(null);
    setMessage(null);

    const { error: resendError } = await resendVerificationEmail(email);

    setResending(false);
    if (resendError) {
      setError(resendError.message);
      return;
    }

    setMessage("A new verification email has been sent.");
  };

  return (
    <Dialog
      open
      onClose={() => navigate("/", { replace: true })}
      fullWidth
      maxWidth="sm"
      aria-labelledby="verify-email-title"
      aria-describedby="verify-email-description"
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: "blur(3px)",
          },
        },
      }}
      PaperProps={{
        sx: {
          maxWidth: 520,
          borderRadius: "12px",
          border: `1px solid ${tokens.colors.border}`,
          boxShadow: "0 24px 70px rgba(16, 32, 23, 0.28)",
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 56,
          px: 3,
          pt: 1,
          color: tokens.colors.primary.main,
        }}
      >
        <Typography component="span" sx={{ fontSize: 20, fontWeight: 700 }}>
          <BrandName />
        </Typography>
        <IconButton
          aria-label="Close verification dialog"
          onClick={() => navigate("/", { replace: true })}
          size="small"
          sx={{
            position: "absolute",
            top: "50%",
            right: 16,
            transform: "translateY(-50%)",
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <DialogContent sx={{ pt: "8px !important", pb: 3.5, px: { xs: 3, sm: 4 } }}>
        <Typography
          id="verify-email-title"
          component="h2"
          sx={{
            m: 0,
            color: tokens.colors.text.primary,
            fontSize: 22,
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          Verify your email
        </Typography>
        <Typography
          id="verify-email-description"
          sx={{
            mt: 0.75,
            mb: 2.5,
            color: tokens.colors.text.secondary,
            fontSize: 12,
            lineHeight: 1.6,
            textAlign: "center",
          }}
        >
          Confirm your email address to continue setting up your account.
        </Typography>

        <SetupProgress activeStep={0} />
        <Stack spacing={2.5} alignItems="center" sx={{ mt: 2.5 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              bgcolor: tokens.colors.background.features,
              color: tokens.colors.primary.main,
              display: "grid",
              placeItems: "center",
            }}
          >
            <MarkEmailUnreadOutlinedIcon fontSize="large" />
          </Box>

          <Typography color="text.secondary" textAlign="center">
            We sent a verification link to
          </Typography>
          <Typography
            fontWeight={700}
            textAlign="center"
            sx={{ overflowWrap: "anywhere" }}
          >
            {email || "your email address"}
          </Typography>

          <Alert severity="info" sx={{ width: "100%" }}>
            If this email can be used to create an account, we’ll send a
            verification link. Check your spam folder if you don’t see it. If
            you already have an account, sign in instead.
          </Alert>
          <Button
            fullWidth
            variant="text"
            onClick={() => navigate("/?auth=sign-in")}
            sx={{ textTransform: "none" }}
          >
            Already have an account? Sign in
          </Button>

          {error && (
            <Alert severity="error" sx={{ width: "100%" }}>
              {error}
            </Alert>
          )}
          {message && (
            <Alert severity="success" sx={{ width: "100%" }}>
              {message}
            </Alert>
          )}

          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={continueToHome}
            disabled={checking}
            sx={{ textTransform: "none", minHeight: 48 }}
          >
            {checking ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "I’ve verified my email"
            )}
          </Button>

          <Button
            variant="text"
            onClick={resendEmail}
            disabled={resending || !email}
            sx={{ textTransform: "none" }}
          >
            {resending ? (
              <CircularProgress size={20} />
            ) : (
              "Resend verification email"
            )}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
