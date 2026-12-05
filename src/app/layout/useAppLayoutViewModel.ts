import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import i18n from "../localization/i18n";
import type {
  FarmItem,
  FarmRole,
} from "../../features/farm/model/entities/FarmItem";
import { getFarmPermissions } from "../../features/farm/model/entities/farmPermissions";
import type { FarmsRepository } from "../../features/farm/model/repositories/FarmsRepository";
import { signOut } from "../../features/authentication/model/auth_model";
import {
  DEFAULT_PROFILE_LANGUAGE,
  loadProfileLanguagePreference,
} from "../../features/profile/model/languagePreference";
import {
  isUserProfileData,
  readUserProfile,
  USER_PROFILE_UPDATED_EVENT,
  type UserProfileData,
} from "../../features/profile/model/userProfileStorage";
import type { NavItemId } from "../../shared/types/navigation";
import { FARM_NAV_ITEMS } from "./navigation/farmNavigation";

type FarmsRepositoryPort = Pick<FarmsRepository, "getMyFarms">;

export function useAppLayoutViewModel(farmsRepository: FarmsRepositoryPort) {
  const { t } = useTranslation("ui");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasNotifications, setHasNotifications] = useState(true);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [farms, setFarms] = useState<FarmItem[]>([]);
  const [farmListLoading, setFarmListLoading] = useState(true);
  const [farmListError, setFarmListError] = useState<string | null>(null);
  const [languagePreferenceLoading, setLanguagePreferenceLoading] =
    useState(true);
  const [languagePreferenceError, setLanguagePreferenceError] = useState<
    string | null
  >(null);
  const [farmMenuAnchor, setFarmMenuAnchor] = useState<HTMLElement | null>(null);
  const [livestockExpandedOverride, setLivestockExpandedOverride] =
    useState<boolean | null>(null);
  const [healthExpandedOverride, setHealthExpandedOverride] =
    useState<boolean | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(() => {
    const result = readUserProfile();
    return result.ok ? result.value : null;
  });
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

  const loadLanguagePreference = useCallback(async () => {
    setLanguagePreferenceLoading(true);
    setLanguagePreferenceError(null);
    try {
      const language = await loadProfileLanguagePreference();
      await i18n.changeLanguage(language);
    } catch (error) {
      await i18n.changeLanguage(DEFAULT_PROFILE_LANGUAGE);
      setLanguagePreferenceError(
        error instanceof Error
          ? error.message
          : "We couldn't load or initialize your language preference.",
      );
    } finally {
      setLanguagePreferenceLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLanguagePreference();
  }, [loadLanguagePreference]);

  useEffect(() => {
    const syncProfile = (event: Event) => {
      if (event instanceof CustomEvent && isUserProfileData(event.detail)) {
        setUserProfile(event.detail);
        return;
      }

      const result = readUserProfile();
      setUserProfile(result.ok ? result.value : null);
    };

    window.addEventListener(USER_PROFILE_UPDATED_EVENT, syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener(USER_PROFILE_UPDATED_EVENT, syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  const profileName = [userProfile?.firstName, userProfile?.lastName]
    .filter((name): name is string => Boolean(name?.trim()))
    .join(" ");
  const currentFarm = farms.find((farm) => farm.id === farmId);
  const currentFarmRole: FarmRole | undefined = currentFarm?.role;
  const permissions = getFarmPermissions(currentFarmRole);
  const translatedNavItems = FARM_NAV_ITEMS.map((item) => ({
    ...item,
    label: t(`shell.${getNavigationTranslationKey(item.id)}`),
    children: item.children?.map((child) => ({
      ...child,
      label: t(`shell.${getNavigationTranslationKey(child.id)}`),
    })),
  }));
  const navItems =
    permissions.canManageFarmSettings
      ? translatedNavItems
      : translatedNavItems.filter((item) => item.id !== "settings");
  const currentUser = useMemo(
    () => ({
      name: profileName,
      role:
        currentFarm?.role === "owner"
          ? t("shell.owner")
          : currentFarm?.role === "worker"
            ? t("shell.worker")
            : currentFarm?.role === "unknown"
              ? t("shell.farmMember")
              : undefined,
      initials: `${userProfile?.firstName.trim().charAt(0) ?? ""}${userProfile?.lastName
        .trim()
        .charAt(0) ?? ""}`.toUpperCase(),
      photoUrl: userProfile?.photoDataUrl ?? null,
    }),
    [currentFarm, profileName, t, userProfile],
  );
  const farmProfile = useMemo(
    () => ({ name: currentFarm?.name ?? "", owner: currentUser }),
    [currentFarm, currentUser],
  );

  const activeNavItem =
    translatedNavItems.find((item) => {
      const itemPath = `/farms/${farmId}/${item.path}`;
      return (
        location.pathname === itemPath ||
        location.pathname.startsWith(`${itemPath}/`)
      );
    }) ?? translatedNavItems[0];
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
      const item = navItems.find((navItem) => navItem.id === id);
      if (!item) return;
      if (!farmId) {
        throw new Error("AppLayout requires a farmId route parameter.");
      }
      setLivestockExpandedOverride(null);
      setHealthExpandedOverride(null);
      navigate(`/farms/${farmId}/${item.path}`);
    },
    [farmId, navigate, navItems],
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
        setFarmListError(
          "That farm is no longer available. Refresh the list and try again.",
        );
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

  const onLogout = useCallback(() => {
    setLogoutConfirmOpen(true);
  }, []);

  const cancelLogout = useCallback(() => {
    setLogoutConfirmOpen(false);
  }, []);

  const confirmLogout = useCallback(async () => {
    setLogoutConfirmOpen(false);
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
    logoutConfirmOpen,
    farms,
    farmListLoading,
    farmListError,
    languagePreferenceLoading,
    languagePreferenceError,
    farmMenuAnchor,
    farmId,
    currentUser,
    currentFarmRole,
    permissions,
    farmProfile,
    navItems,
    breadcrumb,
    toggleSidebar,
    selectNav,
    selectNavPath,
    toggleNavItem,
    onSearchChange,
    loadFarms,
    loadLanguagePreference,
    openFarmMenu,
    closeFarmMenu,
    selectFarm,
    viewAllFarms,
    clearNotifications,
    onLogout,
    cancelLogout,
    confirmLogout,
    clearLogoutError,
  };
}

export type AppLayoutViewModel = ReturnType<typeof useAppLayoutViewModel>;

function getNavigationTranslationKey(id: string): string {
  const keys: Record<string, string> = {
    dashboard: "dashboard",
    livestock: "livestock",
    health: "healthRecords",
    settings: "farmSettings",
    animal: "animals",
    "animal-group": "animalGroups",
    "health-history": "healthHistory",
    "care-schedule": "careSchedule",
  };
  return keys[id] ?? id;
}
