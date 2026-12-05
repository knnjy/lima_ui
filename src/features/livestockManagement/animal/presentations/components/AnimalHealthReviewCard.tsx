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
          ? `${count} health record${count === 1 ? "" : "s"} need review`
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
        borderColor: "transparent",
        bgcolor: "primary.main",
        color: "common.white",
        boxShadow: "0 4px 14px rgba(22, 61, 41, 0.12)",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
          <Typography
            variant="h6"
            component="h2"
            fontWeight={700}
            sx={{ color: "common.white" }}
          >
            {title}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "rgba(255,255,255,0.82)" }}
          >
            {description}
          </Typography>
        </Stack>
        <Button
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          onClick={status === "error" ? onRetry : onReview}
          sx={{
            alignSelf: { xs: "flex-start", sm: "center" },
            px: 1.75,
            bgcolor: "#FFFFFF",
            color: "primary.main",
            fontWeight: 700,
            whiteSpace: "nowrap",
            "&:hover": { bgcolor: "#EDF2E6" },
          }}
        >
          {status === "error" ? "Retry" : "Review health records"}
        </Button>
      </Stack>
    </Paper>
  );
}
