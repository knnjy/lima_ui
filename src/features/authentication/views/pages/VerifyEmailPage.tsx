import MarkEmailUnreadOutlinedIcon from "@mui/icons-material/MarkEmailUnreadOutlined";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../../../app/layout/AuthLayout";
import { tokens } from "../../../../shared/theme/tokens";
import { SetupProgress } from "../components/SetupProgress";

interface RegisterLocationState {
  email?: unknown;
}

export default function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as RegisterLocationState | null;
  const email = typeof state?.email === "string" ? state.email : "";

  const continueToOnboarding = () => {
    navigate("/onboarding", { state: { email } });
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

        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={continueToOnboarding}
          sx={{ textTransform: "none", minHeight: 48 }}
        >
          I’ve verified my email
        </Button>
      </Stack>
    </AuthLayout>
  );
}
