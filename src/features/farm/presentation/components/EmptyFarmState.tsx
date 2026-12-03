import AddIcon from "@mui/icons-material/Add";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import { Avatar, Button, Paper, Typography } from "@mui/material";

interface Props {
  hasInvitations: boolean;
  onCreateFarm: () => void;
}

export function EmptyFarmsState({ hasInvitations, onCreateFarm }: Props) {
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2.5,
        minHeight: 190,
        p: 2.5,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
        textAlign: "center",
        bgcolor: "background.paper",
      }}
    >
      <Avatar sx={{ width: 44, height: 44, bgcolor: "rgba(112, 141, 54, 0.12)", color: "secondary.dark" }}>
        <HomeWorkOutlinedIcon fontSize="medium" />
      </Avatar>
      <Typography variant="subtitle1" component="h2" fontWeight={700} color="primary.dark">
        No farms yet
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 420 }}>
        {hasInvitations
          ? "Accept an invitation above to join a farm as a worker, or create your own farm as an owner."
          : "Create your own farm as an owner to start keeping records."}
      </Typography>
      <Button
        variant="contained"
        size="small"
        startIcon={<AddIcon />}
        onClick={onCreateFarm}
        sx={{ mt: 0.5, px: 2, textTransform: "none", fontWeight: 600 }}
      >
        Create your first farm
      </Button>
    </Paper>
  );
}