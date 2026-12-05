import type { FarmRole } from "./FarmItem";

export interface FarmPermissions {
  canManageFarmSettings: boolean;
  canManageFarmMembers: boolean;
  canDeleteLivestock: boolean;
  canCreateCareSchedules: boolean;
  canUpdateObservationStatus: (
    recordedById: string | null,
    currentUserId: string | null,
  ) => boolean;
}

export function getFarmPermissions(
  role: FarmRole | undefined,
): FarmPermissions {
  const isOwner = role === "owner";
  const isWorker = role === "worker";

  return {
    canManageFarmSettings: isOwner,
    canManageFarmMembers: isOwner,
    canDeleteLivestock: isOwner,
    canCreateCareSchedules: isOwner,
    canUpdateObservationStatus: (recordedById, currentUserId) =>
      isOwner ||
      (isWorker &&
        Boolean(recordedById) &&
        Boolean(currentUserId) &&
        recordedById === currentUserId),
  };
}
