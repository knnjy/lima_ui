import type { PageMetaApi } from "../../../../shared/model/PageMetaApi";

export interface FarmLocationApi {
  province: string | null;
  city_municipality: string | null;
  address_line: string | null;
}

export interface FarmMembershipRoleApi {
  membership_id: string;
  role_id: number | string;
  role_name: string;
}

export interface FarmApiItem {
  farm_id: string;
  farm_name: string;
  location: FarmLocationApi | null;
  role: FarmMembershipRoleApi;
}

export interface FarmQuotaApi {
  owned_count: number;
  max_owned: number;
}

export interface FarmListApiResponse {
  data: FarmApiItem[];
  meta: PageMetaApi;
  quota?: FarmQuotaApi;
}

// ---------- Domain layer (what the UI uses) ----------

export type FarmRole = "owner" | "worker" | "unknown";

export interface FarmItem {
  id: string;
  name: string;
  location: string; // display text, e.g. "San Jose, Camarines Sur"
  province?: string;
  cityMunicipality?: string;
  addressLine?: string;
  role: FarmRole;
  membershipId: string;
}

export interface FarmQuota {
  ownedCount: number;
  maxOwned: number;
  canCreate: boolean;
}

export interface FarmList {
  farms: FarmItem[];
  total: number;
  quota: FarmQuota | null;
}



export type LoadStatus = "loading" | "error" | "ready";

// ---------- Mapping (keep in the infrastructure layer) ----------

const toFarmRole = (
  roleId: number | string | undefined,
  roleName: string | undefined,
): FarmRole => {
  const normalizedRoleId = `${roleId ?? ""}`.trim().toLowerCase();
  if (normalizedRoleId === "1" || normalizedRoleId === "owner") {
    return "owner";
  }
  if (normalizedRoleId === "2" || normalizedRoleId === "worker") {
    return "worker";
  }
  if (normalizedRoleId) return "unknown";

  const normalizedRoleName = roleName?.trim().toLowerCase() ?? "";
  if (normalizedRoleName.includes("owner")) return "owner";
  if (normalizedRoleName.includes("worker")) return "worker";
  return "unknown";
};

export const toFarmItem = (api: FarmApiItem): FarmItem => ({
  id: api.farm_id,
  name: api.farm_name,
  location: [
    api.location?.address_line,
    api.location?.city_municipality,
    api.location?.province,
  ]
    .filter(Boolean)
    .join(", "),
  province: api.location?.province ?? "",
  cityMunicipality: api.location?.city_municipality ?? "",
  addressLine: api.location?.address_line ?? "",
  role: toFarmRole(api.role.role_id, api.role.role_name),
  membershipId: api.role.membership_id,
});

export const toFarmList = (api: FarmListApiResponse): FarmList => ({
  farms: api.data.map(toFarmItem),
  total: api.meta.total,
  quota: api.quota
    ? {
        ownedCount: api.quota.owned_count,
        maxOwned: api.quota.max_owned,
        canCreate: api.quota.owned_count < api.quota.max_owned,
      }
    : null,
});