import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import {
  Box,
  Divider,
  IconButton,
  Link,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";

interface Props {
  helpHref: string;
  onLogout: () => void;
}

export function AccountHeader({ helpHref, onLogout }: Props) {
  const [profileMenuAnchor, setProfileMenuAnchor] =
    useState<HTMLElement | null>(null);

  const closeProfileMenu = () => setProfileMenuAnchor(null);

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
        <Typography variant="h5" component="span" fontWeight={700} color="primary">
          LiMa
        </Typography>
        <Divider orientation="vertical" flexItem sx={{ my: 1.5 }} />
        <Typography variant="body2" color="text.secondary">
          Your farm, in good hands.
        </Typography>
      </Stack>

      <Stack component="nav" aria-label="Account" direction="row" alignItems="center" spacing={2}>
        <Link href={helpHref} underline="none" color="text.secondary" fontWeight={500} variant="body2">
          Need help?
        </Link>
        <IconButton
          color="primary"
          aria-label="Open profile menu"
          aria-haspopup="true"
          aria-expanded={Boolean(profileMenuAnchor)}
          onClick={(event) => setProfileMenuAnchor(event.currentTarget)}
        >
          <AccountCircleOutlinedIcon />
        </IconButton>
        <Menu
          anchorEl={profileMenuAnchor}
          open={Boolean(profileMenuAnchor)}
          onClose={closeProfileMenu}
        >
          <MenuItem
            component={RouterLink}
            to="/profile"
            onClick={closeProfileMenu}
          >
            Profile
          </MenuItem>
          <MenuItem
            onClick={() => {
              closeProfileMenu();
              onLogout();
            }}
          >
            Log out
          </MenuItem>
        </Menu>
      </Stack>
    </Box>
  );
}
