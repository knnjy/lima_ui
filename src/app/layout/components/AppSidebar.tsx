import {
  ChevronLeft as ChevronLeftIcon,
  ExpandMore as ExpandMoreIcon,
  HomeWorkOutlined as HomeWorkOutlinedIcon,
  Logout as LogoutIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  List,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import limaLogo from "../../../shared/assets/lima-logo.png";
import { BrandName } from "../../../shared/components/BrandName";
import type { AppLayoutViewModel } from "../useAppLayoutViewModel";
import { AppSidebarNavItem } from "./AppSidebarNavItem";

const PROFILE_GREEN = "#193F2D";
const SOFT_BORDER = "#D9E3D4";
const FARM_CARD_BACKGROUND = "#F7F8F2";
const PROFILE_TINT = "#EEF3E8";
const MUTED_TEXT = "#626F60";

export function AppSidebar({ vm }: { vm: AppLayoutViewModel }) {
  const { t } = useTranslation("ui");
  return (
    <Box
      component="aside"
      sx={{
        display: { xs: "none", sm: "flex" },
        width: {
          xs: 0,
          sm: vm.sidebarCollapsed ? 68 : 205,
          lg: vm.sidebarCollapsed ? 68 : 250,
        },
        minWidth: {
          xs: 0,
          sm: vm.sidebarCollapsed ? 68 : 205,
          lg: vm.sidebarCollapsed ? 68 : 250,
        },
        height: "100%",
        bgcolor: "background.paper",
        borderRight: "1px solid",
        borderColor: "divider",
        flexDirection: "column",
        transition: "width 0.2s ease",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          pt: 2.5,
          pb: 1.5,
          minHeight: 56,
        }}
      >
        {!vm.sidebarCollapsed && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
            }}
          >
            <Box
              component="img"
              src={limaLogo}
              alt=""
              aria-hidden="true"
              sx={{ width: 36, height: 36, objectFit: "contain", flex: "none" }}
            />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: 27,
                color: "primary.main",
                letterSpacing: -0.5,
              }}
            >
              <BrandName />
            </Typography>
          </Box>
        )}
        <IconButton
          size="small"
          onClick={vm.toggleSidebar}
          aria-label={vm.sidebarCollapsed ? t("shell.expandSidebar") : t("shell.collapseSidebar")}
          sx={{
            bgcolor: "#EDF2E6",
            width: 36,
            height: 36,
            borderRadius: 1.5,
            "&:hover": { bgcolor: "#E2EAD9" },
          }}
        >
          <ChevronLeftIcon
            sx={{
              color: "primary.main",
              transform: vm.sidebarCollapsed ? "rotate(180deg)" : "none",
              transition: "transform 0.2s",
            }}
          />
        </IconButton>
      </Box>

      <Box sx={{ px: 1.5, mb: 1.25 }}>
        <Button
          fullWidth
          variant="text"
          startIcon={!vm.sidebarCollapsed ? <HomeWorkOutlinedIcon fontSize="small" /> : undefined}
          endIcon={!vm.sidebarCollapsed ? <ExpandMoreIcon fontSize="small" /> : undefined}
          onClick={(event) => vm.openFarmMenu(event.currentTarget)}
          aria-label={`${t("shell.openFarmList")}: ${vm.farmProfile.name || t("common.notAvailable")}`}
          sx={{
            minWidth: 0,
            minHeight: 56,
            justifyContent: vm.sidebarCollapsed ? "center" : "flex-start",
            px: 1.25,
            py: 1,
            border: `1px solid ${SOFT_BORDER}`,
            borderRadius: "12px",
            bgcolor: FARM_CARD_BACKGROUND,
            color: PROFILE_GREEN,
            fontSize: 12,
            fontWeight: 600,
            textTransform: "none",
            "&:hover": { bgcolor: PROFILE_TINT },
            "& .MuiButton-endIcon": { ml: "auto" },
          }}
        >
          {vm.sidebarCollapsed ? (
            <HomeWorkOutlinedIcon fontSize="small" />
          ) : (
            <Box sx={{ minWidth: 0, textAlign: "left" }}>
              <Typography
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {vm.farmProfile.name || t("shell.selectFarm")}
              </Typography>
              <Typography sx={{ mt: 0.25, color: MUTED_TEXT, fontSize: 11 }}>
                {t("shell.farmWorkspace")}
              </Typography>
            </Box>
          )}
        </Button>
      </Box>

      {!vm.sidebarCollapsed && (
        <Box sx={{ px: 2, mb: 1.5 }}>
          <TextField
            fullWidth
            size="small"
            placeholder={t("shell.searchAnimals")}
            value={vm.searchQuery}
            onChange={(event) => vm.onSearchChange(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: "secondary.main" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 1.5,
                fontSize: 12,
                bgcolor: "background.default",
              },
            }}
          />
        </Box>
      )}

      <Box sx={{ flex: 1, overflowY: "auto", px: 1.5 }}>
        <List disablePadding>
          {vm.navItems.map((item) => (
            <AppSidebarNavItem
              key={item.id}
              item={item}
              active={vm.activeNavId === item.id}
              activeChildId={vm.activeNavChildId}
              expanded={vm.expandedNavId === item.id}
              collapsed={vm.sidebarCollapsed}
              onSelect={vm.selectNav}
              onSelectPath={vm.selectNavPath}
              onToggle={vm.toggleNavItem}
            />
          ))}
        </List>
      </Box>

      <Box sx={{ px: 2, pb: 2, pt: 1 }}>
        {!vm.sidebarCollapsed && (
          <>
            <Typography variant="caption" display="block" sx={{ pl: 1.5, mb: 0.25 }}>
              {t("shell.farmProfileAccount")}
            </Typography>
            <Typography variant="caption" display="block" sx={{ pl: 1.5, mb: 1.5 }}>
              {t("shell.help")}
            </Typography>
          </>
        )}
        <Divider sx={{ mb: 1.5 }} />
        <Tooltip title={vm.sidebarCollapsed ? t("shell.logOut") : ""} placement="right">
          <Button
            fullWidth
            startIcon={<LogoutIcon fontSize="small" />}
            onClick={vm.onLogout}
            sx={{
              justifyContent: vm.sidebarCollapsed ? "center" : "flex-start",
              color: "text.primary",
              fontSize: 13,
              fontWeight: 400,
              minWidth: 0,
              px: vm.sidebarCollapsed ? 0 : 1.25,
            }}
          >
            {!vm.sidebarCollapsed && t("shell.logOut")}
          </Button>
        </Tooltip>
      </Box>
    </Box>
  );
}
