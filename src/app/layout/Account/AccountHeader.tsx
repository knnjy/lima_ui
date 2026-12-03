import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import {
  Box,
  Button,
  Divider,
  IconButton,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { tokens } from "../../../shared/theme/tokens";

interface Props {
  helpHref: string;
  onLogout: () => void;
}

export function AccountHeader({ helpHref, onLogout }: Props) {
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
        minHeight: 58,
        px: { xs: 2, sm: 3, md: 6 },
        bgcolor: tokens.colors.background.subtle,
        borderBottom: 1,
        borderColor: "divider",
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

      <Stack component="nav" aria-label="Account" direction="row" alignItems="center" spacing={1.5}>
        <Link href={helpHref} underline="none" color="text.secondary" fontWeight={500} variant="body2">
          Need help?
        </Link>
        <IconButton
          component={RouterLink}
          to="/profile"
          color="primary"
          aria-label="Profile"
        >
          <AccountCircleOutlinedIcon />
        </IconButton>
        <Button
          color="inherit"
          onClick={onLogout}
          sx={{ px: 0, minWidth: 0, color: "text.primary", fontSize: 13, textTransform: "none" }}
        >
          Log out
        </Button>
      </Stack>
    </Box>
  );
}
