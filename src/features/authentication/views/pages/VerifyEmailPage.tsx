import MarkEmailUnreadOutlinedIcon from "@mui/icons-material/MarkEmailUnreadOutlined";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../../../app/layout/AuthLayout";
import { tokens } from "../../../../shared/theme/tokens";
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

  const continueToOnboarding = async () => {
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
      setError("Your email has not been verified yet.");
      return;
    }

    navigate("/onboarding", { state: { email } });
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
    <AuthLayout
      title="Verify your email"
      subtitle="Confirm your email address to continue setting up your account."
    >
      <SetupProgress activeStep={0} />
      <Stack spacing={2.5} alignItems="center">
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
        <Typography fontWeight={700} textAlign="center" sx={{ overflowWrap: "anywhere" }}>
          {email || "your email address"}
        </Typography>

        <Alert severity="info" sx={{ width: "100%" }}>
          Open the email and follow its verification link. Check your spam
          folder if you don’t see it.
        </Alert>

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
          onClick={continueToOnboarding}
          disabled={checking}
          sx={{ textTransform: "none", minHeight: 48 }}
        >
          {checking ? <CircularProgress size={24} color="inherit" /> : "I’ve verified my email"}
        </Button>

        <Button
          variant="text"
          onClick={resendEmail}
          disabled={resending || !email}
          sx={{ textTransform: "none" }}
        >
          {resending ? <CircularProgress size={20} /> : "Resend verification email"}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
