import type { NavItem } from "../../../shared/types/navigation";

export const FARM_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard (Home)", path: "dashboard", icon: "home" },
  {
    id: "livestock",
    label: "Livestock Management",
    path: "livestock",
    icon: "pets",
    children: [
      { id: "animal", label: "Animals", path: "livestock" },
      { id: "animal-group", label: "Animal Groups", path: "livestock/animal-groups" },
    ],
  },
  {
    id: "health",
    label: "Health Records",
    path: "health-records",
    icon: "health",
    children: [
      { id: "health-history", label: "Health History", path: "health-records" },
      {
        id: "care-schedule",
        label: "Vaccination & Treatment Schedule",
        path: "health-records/treatments-vaccinations",
      },
    ],
  },
  { id: "settings", label: "Settings / Profile", path: "settings", icon: "settings" },
];
