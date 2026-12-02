import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { NavItemId } from "../../shared/types/navigation";
import { signOut } from "../../features/authentication/model/auth_model";
import { FARM_NAV_ITEMS } from "./navigation/farmNavigation";

export function useAppLayoutViewModel() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasNotifications, setHasNotifications] = useState(true);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [livestockExpandedOverride, setLivestockExpandedOverride] =
    useState<boolean | null>(null);
  const [healthExpandedOverride, setHealthExpandedOverride] =
    useState<boolean | null>(null);
  const { farmId } = useParams<"farmId">();
  const location = useLocation();
  const navigate = useNavigate();

  const currentUser = useMemo(
    () => ({
      id: "1",
      firstName: "Emma",
      lastName: "Miller",
      role: "Owner",
      initials: "EM",
    }),
    [],
  );
  const farmProfile = useMemo(
    () => ({ name: "Example Farm", owner: currentUser }),
    [currentUser],
  );

  const activeNavItem =
    FARM_NAV_ITEMS.find((item) => {
      const itemPath = `/farms/${farmId}/${item.path}`;
      return (
        location.pathname === itemPath ||
        location.pathname.startsWith(`${itemPath}/`)
      );
    }) ?? FARM_NAV_ITEMS[0];
  const activeNavChild =
    activeNavItem.children?.find(
      (child) => location.pathname === `/farms/${farmId}/${child.path}`,
    ) ??
    activeNavItem.children?.find((child) =>
      location.pathname.startsWith(`/farms/${farmId}/${child.path}/`),
    );
  const livestockExpanded =
    livestockExpandedOverride ?? activeNavItem.id === "livestock";
  const healthExpanded =
    healthExpandedOverride ?? activeNavItem.id === "health";
  const breadcrumb = activeNavChild
    ? `${activeNavItem.label} / ${activeNavChild.label}`
    : activeNavItem.id === "dashboard"
      ? "Livestock Management / Home"
      : `Livestock Management / ${activeNavItem.label}`;

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((collapsed) => !collapsed);
  }, []);

  const selectNav = useCallback(
    (id: NavItemId) => {
      const item = FARM_NAV_ITEMS.find((navItem) => navItem.id === id);
      if (!item) {
        return;
      }
      if (!farmId) {
        throw new Error("AppLayout requires a farmId route parameter.");
      }
      setLivestockExpandedOverride(null);
      setHealthExpandedOverride(null);
      navigate(`/farms/${farmId}/${item.path}`);
    },
    [farmId, navigate],
  );

  const selectNavPath = useCallback(
    (path: string) => {
      if (!farmId) {
        throw new Error("AppLayout requires a farmId route parameter.");
      }
      setLivestockExpandedOverride(path.startsWith("livestock"));
      setHealthExpandedOverride(path.startsWith("health-records"));
      navigate(`/farms/${farmId}/${path}`);
    },
    [farmId, navigate],
  );

  const toggleNavItem = useCallback(
    (id: NavItemId) => {
      if (id === "livestock") {
        setHealthExpandedOverride(false);
        setLivestockExpandedOverride(
          (expanded) => !(expanded ?? activeNavItem.id === "livestock"),
        );
      } else if (id === "health") {
        setLivestockExpandedOverride(false);
        setHealthExpandedOverride(
          (expanded) => !(expanded ?? activeNavItem.id === "health"),
        );
      }
    },
    [activeNavItem.id],
  );

  const onSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
  }, []);

  const clearNotifications = useCallback(() => {
    setHasNotifications(false);
  }, []);

  const onLogActivity = useCallback(() => {
    console.log("Log Activity clicked");
  }, []);

  const onLogout = useCallback(async () => {
    setLogoutError(null);
    try {
      const { error } = await signOut();
      if (error) throw error;
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "We couldn't log you out.",
      );
    }
  }, [navigate]);

  const clearLogoutError = useCallback(() => setLogoutError(null), []);

  return {
    sidebarCollapsed,
    activeNavId: activeNavItem.id,
    activeNavChildId: activeNavChild?.id ?? null,
    expandedNavId: livestockExpanded
      ? "livestock"
      : healthExpanded
        ? "health"
        : null,
    searchQuery,
    hasNotifications,
    logoutError,
    currentUser,
    farmProfile,
    navItems: FARM_NAV_ITEMS,
    breadcrumb,
    toggleSidebar,
    selectNav,
    selectNavPath,
    toggleNavItem,
    onSearchChange,
    clearNotifications,
    onLogActivity,
    onLogout,
    clearLogoutError,
  };
}

export type AppLayoutViewModel = ReturnType<typeof useAppLayoutViewModel>;
