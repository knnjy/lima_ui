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

type ProfileField = "firstName" | "middleName" | "lastName" | "suffix" | "birthDate" | "gender";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { email?: unknown } | null;
  const email = typeof state?.email === "string" ? state.email : "";
  const [profile, setProfile] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    suffix: "",
    birthDate: "",
    gender: "",
  });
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
    navigate("/onboarding/photo", {
      state: { email, profile, emailUpdates },
    });
  };

  const updateProfileField = (field: ProfileField, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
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
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              label="First name"
              autoComplete="given-name"
              value={profile.firstName}
              onChange={(event) => updateProfileField("firstName", event.target.value)}
              required
            />
            <TextField
              fullWidth
              label="Middle name"
              autoComplete="additional-name"
              value={profile.middleName}
              onChange={(event) => updateProfileField("middleName", event.target.value)}
            />
            <TextField
              fullWidth
              label="Last name"
              autoComplete="family-name"
              value={profile.lastName}
              onChange={(event) => updateProfileField("lastName", event.target.value)}
              required
            />
            <TextField
              fullWidth
              label="Suffix"
              value={profile.suffix}
              onChange={(event) => updateProfileField("suffix", event.target.value)}
            />
            <TextField
              fullWidth
              label="Birth date"
              type="date"
              value={profile.birthDate}
              onChange={(event) => updateProfileField("birthDate", event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              fullWidth
              label="Gender"
              value={profile.gender}
              onChange={(event) => updateProfileField("gender", event.target.value)}
            />
          </Box>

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
            disabled={!profile.firstName.trim() || !profile.lastName.trim()}
            sx={{ textTransform: "none", minHeight: 48 }}
          >
            Finish setup
          </Button>
        </Stack>
      </Box>
    </AuthLayout>
  );
}
