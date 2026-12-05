import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import {
  Box,
  Button,
  Divider,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import limaLogo from "../../../shared/assets/lima-logo.png";
import { tokens } from "../../../shared/theme/tokens";

const PROFILE_GREEN = "#193F2D";
const SOFT_BORDER = "#D9E3D4";
const PROFILE_TINT = "#EEF3E8";
const HOVER_TINT = "#E2EBDD";
const FOCUS_GREEN = "#708D36";
const MUTED_TEXT = "#626F60";

interface Props {
  helpHref: string;
  onLogout: () => void;
}

export function AccountHeader({ helpHref, onLogout }: Props) {
  const { t } = useTranslation("account");

  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
        minHeight: 64,
        px: { xs: 2, sm: 3, md: 6 },
        bgcolor: tokens.colors.background.subtle,
        borderBottom: 1,
        borderColor: "divider",
        fontFamily: tokens.fontFamily.body,
        "& .MuiTypography-root, & .MuiButton-root, & .MuiLink-root": {
          fontFamily: tokens.fontFamily.body,
        },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <Box
            component="img"
            src={limaLogo}
            alt=""
            aria-hidden="true"
            sx={{ width: 32, height: 32, objectFit: "contain", flex: "none" }}
          />
          <Typography
            variant="h5"
            component="span"
            fontWeight={700}
            sx={{ color: PROFILE_GREEN }}
          >
            LiMa
          </Typography>
        </Stack>
        <Divider orientation="vertical" flexItem sx={{ my: 1.5 }} />
        <Typography variant="body2" sx={{ color: MUTED_TEXT }}>
          {t("tagline")}
        </Typography>
      </Stack>

      <Stack component="nav" aria-label={t("navLabel")} direction="row" alignItems="center" spacing={1.5}>
        <Link
          href={helpHref}
          underline="none"
          fontWeight={500}
          variant="body2"
          sx={{ color: MUTED_TEXT }}
        >
          {t("help")}
        </Link>
        <Button
          component={RouterLink}
          to="/profile"
          startIcon={<PersonOutlineIcon />}
          aria-label={t("openProfile")}
          sx={{
            minHeight: 40,
            px: 1.75,
            border: `1px solid ${SOFT_BORDER}`,
            borderRadius: 999,
            bgcolor: PROFILE_TINT,
            color: PROFILE_GREEN,
            fontSize: 13,
            fontWeight: 600,
            textTransform: "none",
            "&:hover": { bgcolor: HOVER_TINT },
            "&:focus-visible": { outline: `3px solid ${FOCUS_GREEN}`, outlineOffset: 2 },
          }}
        >
          {t("myProfile")}
        </Button>
        <Button
          onClick={onLogout}
          sx={{
            px: 0,
            minWidth: 0,
            color: PROFILE_GREEN,
            fontSize: 13,
            textTransform: "none",
            "&:focus-visible": { outline: `3px solid ${FOCUS_GREEN}`, outlineOffset: 2 },
          }}
        >
          {t("logOut")}
        </Button>
      </Stack>
    </Box>
  );
}
