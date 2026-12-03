import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import AuthLayout from "../../../../app/layout/AuthLayout";
import { SetupProgress } from "../components/SetupProgress";
import { isEmailVerified } from "../../model/auth_model";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { email?: unknown } | null;
  const email = typeof state?.email === "string" ? state.email : "";
  const [fullName, setFullName] = useState("");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let active = true;

    isEmailVerified(email).then((result) => {
      if (!active) return;
      if (result.verified) {
        setVerified(true);
      } else {
        navigate("/verify-email", { replace: true, state: { email } });
      }
    });

    return () => {
      active = false;
    };
  }, [email, navigate]);

  const finishSetup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate("/home");
  };

  if (!verified) {
    return (
      <AuthLayout
        title="Checking your email"
        subtitle="Please wait while we confirm your account."
      >
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set up your profile"
      subtitle="Personalize your LiMa experience. You can update these details later."
    >
      <SetupProgress activeStep={1} />
      <Box component="form" onSubmit={finishSetup} noValidate>
        <Stack spacing={2.5}>
          <TextField
            fullWidth
            label="Full name"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />

          <Typography variant="subtitle1" fontWeight={700}>
            Preferences
          </Typography>
          <FormControlLabel
            control={
              <Checkbox
                checked={emailUpdates}
                onChange={(event) => setEmailUpdates(event.target.checked)}
              />
            }
            label="Send me useful product updates by email"
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={!fullName.trim()}
            sx={{ textTransform: "none", minHeight: 48 }}
          >
            Finish setup
          </Button>
        </Stack>
      </Box>
    </AuthLayout>
  );
}
