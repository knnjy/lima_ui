import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../../../app/layout/AuthLayout";
import { SetupProgress } from "../components/SetupProgress";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [emailUpdates, setEmailUpdates] = useState(true);

  const finishSetup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate("/home");
  };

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
