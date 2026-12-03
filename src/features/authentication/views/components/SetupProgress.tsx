import { Box, Step, StepLabel, Stepper } from "@mui/material";

const steps = ["Verify email", "Profile details", "Profile photo", "Home"];

interface Props {
  activeStep: number;
}

export function SetupProgress({ activeStep }: Props) {
  return (
    <Box sx={{ mb: 3 }}>
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
}
