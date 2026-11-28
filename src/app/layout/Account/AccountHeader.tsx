import { useState } from "react";
import { Box, Button, Divider, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import LogoutConfirmModal from "../../../shared/components/LogoutConfirmModal";

interface Props {
  helpHref: string;
  onLogout: () => void | Promise<void>;
}

export function AccountHeader({ helpHref, onLogout }: Props) {
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        minHeight: 92,
        px: { xs: 3, md: 12 },
        bgcolor: "background.paper",
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        <Link
          component={RouterLink}
          to="/home"
          underline="none"
          color="primary"
          variant="h5"
          fontWeight={700}
          aria-label="LiMa farm home"
        >
          LiMa
        </Link>
        <Divider orientation="vertical" flexItem sx={{ my: 1.5 }} />
        <Typography variant="body2" color="text.secondary">
          Your farm, in good hands.
        </Typography>
      </Stack>

      <Stack component="nav" aria-label="Account" direction="row" alignItems="center" spacing={2}>
        <Link href={helpHref} underline="none" color="text.secondary" fontWeight={500} variant="body2">
          Need help?
        </Link>
        <Button
          color="primary"
          onClick={() => setLogoutDialogOpen(true)}
          sx={{ minHeight: 44, fontWeight: 500 }}
        >
          Log out
        </Button>
      </Stack>
      <LogoutConfirmModal
        open={logoutDialogOpen}
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={onLogout}
      />
    </Box>
  );
}
