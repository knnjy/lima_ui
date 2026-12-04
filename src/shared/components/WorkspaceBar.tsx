import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { Avatar, Badge, Box, Button, IconButton, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { tokens } from "../theme/tokens";

const PROFILE_GREEN = "#193F2D";
const WORKSPACE_BORDER = "#E1E7DC";
const SOFT_BORDER = "#D9E3D4";
const PROFILE_TINT = "#EEF3E8";
const MUTED_TEXT = "#626F60";
const FOCUS_GREEN = "#708D36";
const NOTIFICATION_AMBER = "#A5772D";

export interface WorkspaceProfile {
  name: string;
  initials: string;
  role?: string;
  photoUrl?: string | null;
}

interface Props {
  breadcrumb: string;
  profile: WorkspaceProfile;
  onClearNotifications: () => void;
  hasNotifications: boolean;
  backHref?: string;
  backLabel?: string;
}

export function WorkspaceBar({
  breadcrumb,
  profile,
  onClearNotifications,
  hasNotifications,
  backHref,
  backLabel,
}: Props) {
  return (
    <Box
      component="header"
      sx={{
        minHeight: 76,
        px: { xs: 2, sm: 3, md: 4 },
        py: 1.5,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        flexWrap: "wrap",
        bgcolor: tokens.colors.background.paper,
        border: `1px solid ${WORKSPACE_BORDER}`,
        fontFamily: tokens.fontFamily.body,
        "& .MuiTypography-root, & .MuiButton-root": {
          fontFamily: tokens.fontFamily.body,
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
        {backHref && backLabel && (
          <Button
            component={RouterLink}
            to={backHref}
            size="small"
            sx={{
              flex: "none",
              px: 1.5,
              py: 0.75,
              border: `1px solid ${SOFT_BORDER}`,
              borderRadius: 999,
              bgcolor: PROFILE_TINT,
              color: PROFILE_GREEN,
              fontSize: 12,
              fontWeight: 600,
              textTransform: "none",
              "&:focus-visible": { outline: `3px solid ${FOCUS_GREEN}`, outlineOffset: 2 },
            }}
          >
            ‹ {backLabel}
          </Button>
        )}
        <Typography
          variant="body2"
          sx={{
            color: PROFILE_GREEN,
            fontSize: 12,
            fontWeight: 500,
            minWidth: 0,
          }}
        >
          {breadcrumb}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 2 } }}>
        <Typography
          variant="caption"
          sx={{ color: MUTED_TEXT, display: { xs: "none", sm: "block" } }}
        >
          Example data
        </Typography>
        <IconButton
          size="small"
          onClick={onClearNotifications}
          aria-label="Notifications"
          sx={{
            color: PROFILE_GREEN,
            "&:focus-visible": { outline: `3px solid ${FOCUS_GREEN}`, outlineOffset: 2 },
          }}
        >
          <Badge
            variant="dot"
            invisible={!hasNotifications}
            sx={{
              "& .MuiBadge-badge": {
                bgcolor: NOTIFICATION_AMBER,
                width: 6,
                height: 6,
                minWidth: 6,
              },
            }}
          >
            <NotificationsOutlinedIcon sx={{ fontSize: 22 }} />
          </Badge>
        </IconButton>
        <Button
          component={RouterLink}
          to="/profile"
          aria-label={`Open profile${profile.name ? ` for ${profile.name}` : ""}`}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            minWidth: 0,
            p: 0.5,
            color: PROFILE_GREEN,
            textAlign: "left",
            textTransform: "none",
            "&:focus-visible": { outline: `3px solid ${FOCUS_GREEN}`, outlineOffset: 2 },
          }}
        >
          <Avatar
            src={profile.photoUrl ?? undefined}
            alt=""
            sx={{
              width: 36,
              height: 36,
              bgcolor: PROFILE_TINT,
              color: PROFILE_GREEN,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {profile.initials || <PersonOutlineIcon fontSize="small" />}
          </Avatar>
          <Box sx={{ display: { xs: "none", sm: "block" }, minWidth: 0 }}>
            <Typography
              sx={{
                maxWidth: 180,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: 12,
                fontWeight: 600,
                lineHeight: 1.4,
              }}
            >
              {profile.name || "My profile"}
            </Typography>
            {profile.role && (
              <Typography sx={{ fontSize: 11, color: MUTED_TEXT, lineHeight: 1.3 }}>
                {profile.role}
              </Typography>
            )}
          </Box>
        </Button>
      </Box>
    </Box>
  );
}
