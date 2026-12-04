import { ArrowForward as ArrowForwardIcon } from "@mui/icons-material";
import { Button, Paper, Stack, Typography } from "@mui/material";

interface Props {
  status: "loading" | "ready" | "error";
  count: number;
  summary: string | null;
  error: string | null;
  onRetry: () => void;
  onReview: () => void;
}

export function AnimalHealthReviewCard({
  status,
  count,
  summary,
  error,
  onRetry,
  onReview,
}: Props) {
  const title =
    status === "loading"
      ? "Checking health records…"
      : status === "error"
        ? "Health review unavailable"
        : count > 0
          ? `${count} active health ${
              count === 1 ? "observation" : "observations"
            } to review`
          : "No active health observations";

  const description =
    status === "loading"
      ? "Loading recent health observations for this farm."
      : status === "error"
        ? error ?? "We couldn't load health observations."
        : count > 0
          ? summary ?? "Review the active health observations for this farm."
          : "There are no health observations requiring review.";

  return (
    <Paper
      component="section"
      aria-label="Animal health review"
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 3,
        bgcolor: "background.paper",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
          <Typography variant="h6" component="h2" fontWeight={700}>
            {title}
          </Typography>
          <Typography color="text.secondary" variant="body2">
            {description}
          </Typography>
        </Stack>
        <Button
          variant="outlined"
          endIcon={<ArrowForwardIcon />}
          onClick={status === "error" ? onRetry : onReview}
          sx={{ alignSelf: { xs: "flex-start", sm: "center" }, whiteSpace: "nowrap" }}
        >
          {status === "error" ? "Retry" : "Review health records"}
        </Button>
      </Stack>
    </Paper>
  );
}
