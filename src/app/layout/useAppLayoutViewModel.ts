import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { NavItemId } from "../../shared/types/navigation";
import { signOut } from "../../features/authentication/model/auth_model";
import { FARM_NAV_ITEMS } from "./navigation/farmNavigation";
import type { FarmsRepository } from "../../features/farm/model/repositories/FarmsRepository";
import type { FarmItem } from "../../features/farm/model/entities/FarmItem";

type FarmsRepositoryPort = Pick<FarmsRepository, "getMyFarms">;

export function useAppLayoutViewModel(farmsRepository: FarmsRepositoryPort) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasNotifications, setHasNotifications] = useState(true);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [farms, setFarms] = useState<FarmItem[]>([]);
  const [farmListLoading, setFarmListLoading] = useState(true);
  const [farmListError, setFarmListError] = useState<string | null>(null);
  const [farmMenuAnchor, setFarmMenuAnchor] = useState<HTMLElement | null>(null);
  const [livestockExpandedOverride, setLivestockExpandedOverride] =
    useState<boolean | null>(null);
  const [healthExpandedOverride, setHealthExpandedOverride] =
    useState<boolean | null>(null);
  const { farmId } = useParams<"farmId">();
  const location = useLocation();
  const navigate = useNavigate();

  const loadFarms = useCallback(async () => {
    setFarmListLoading(true);
    setFarmListError(null);
    try {
      setFarms(await farmsRepository.getMyFarms());
    } catch (error) {
      setFarmListError(
        error instanceof Error ? error.message : "We couldn't load your farms.",
      );
    } finally {
      setFarmListLoading(false);
    }
  }, [farmsRepository]);

  useEffect(() => {
    void loadFarms();
  }, [loadFarms]);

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
  const currentFarm = farms.find((farm) => farm.id === farmId);
  const farmProfile = useMemo(
    () => ({
      name: currentFarm?.name ??
        (farmListLoading ? "Loading farm…" : "Farm unavailable"),
      owner: currentUser,
    }),
    [currentFarm, currentUser, farmListLoading],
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
    : activeNavItem.label;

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

  const openFarmMenu = useCallback((anchor: HTMLElement) => {
    setFarmMenuAnchor(anchor);
  }, []);

  const closeFarmMenu = useCallback(() => {
    setFarmMenuAnchor(null);
  }, []);

  const selectFarm = useCallback(
    (selectedFarmId: string) => {
      const selectedFarm = farms.find((farm) => farm.id === selectedFarmId);
      if (!selectedFarm) {
        setFarmListError("That farm is no longer available. Refresh the list and try again.");
        return;
      }
      setFarmMenuAnchor(null);
      navigate(`/farms/${selectedFarm.id}/dashboard`);
    },
    [farms, navigate],
  );

  const viewAllFarms = useCallback(() => {
    setFarmMenuAnchor(null);
    navigate("/home");
  }, [navigate]);

  const clearNotifications = useCallback(() => {
    setHasNotifications(false);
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
    farms,
    farmListLoading,
    farmListError,
    farmMenuAnchor,
    farmId,
    currentUser,
    farmProfile,
    navItems: FARM_NAV_ITEMS,
    breadcrumb,
    toggleSidebar,
    selectNav,
    selectNavPath,
    toggleNavItem,
    onSearchChange,
    loadFarms,
    openFarmMenu,
    closeFarmMenu,
    selectFarm,
    viewAllFarms,
    clearNotifications,
    onLogout,
    clearLogoutError,
  };
}

export type AppLayoutViewModel = ReturnType<typeof useAppLayoutViewModel>;
