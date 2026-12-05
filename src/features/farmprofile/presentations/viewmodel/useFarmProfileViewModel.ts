import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  type FarmDetailsDraft,
  type FarmProfileMember,
} from "../../model/farmProfilePreview";
import { farmProfileRepositoriesImpl } from "../../model/repositories/farmProfileRepositoriesImpl";
import type { FarmGeneralSettings } from "../../model/entities/farmProfileResponse";
import { supabaseFarmsRepository } from "../../../farm/model/repositories/supabaseFarmsRepository";
import type { FarmUpdate } from "../../../farm/model/entities/FarmUpdate";
import { InvitationRepositoryImp } from "../../../farm/model/repositories/InvitationRepositoryImp";
import { getCurrentUser } from "../../../authentication/model/auth_model";

export function useFarmProfileViewModel(farmId: string, realFarmName?: string) {
  const { t } = useTranslation("farmProfile");
  const resolvedFarmName = realFarmName?.trim();
  const initialDetails: FarmDetailsDraft = {
    name: resolvedFarmName || "",
    status: "Active",
    province: "",
    city: "",
    address: "",
  };
  const [details, setDetails] = useState(initialDetails);
  const [farmSettings, setFarmSettings] = useState<FarmGeneralSettings | null>(
    null,
  );
  const [members, setMembers] = useState<FarmProfileMember[]>([]);
  const [pendingInvitation, setPendingInvitation] =
    useState<FarmProfileMember | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteStep, setDeleteStep] = useState<1 | 2 | null>(null);
  const [isDeletingFarm, setIsDeletingFarm] = useState(false);
  const [deleteFarmError, setDeleteFarmError] = useState<string | null>(null);
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [memberRemovalError, setMemberRemovalError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    const loadCurrentUser = async () => {
      try {
        const { data, error } = await getCurrentUser();
        if (!active) return;
        if (error) throw error;
        if (!data.user) throw new Error("No authenticated user was found.");
        setCurrentUserId(data.user.id);
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "We couldn't identify the current user.",
        );
      }
    };

    void loadCurrentUser();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!farmId) {
      setIsLoading(false);
      setLoadError("A farm ID is required to load farm settings.");
      return () => {
        active = false;
      };
    }

    const loadFarmSettings = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response =
          await farmProfileRepositoriesImpl.getFarmSetting(farmId);
        if (!active) return;

        setFarmSettings(response);
        setDetails({
          name: response.farm_data.farm_name,
          status: response.farm_data.is_active ? "Active" : "Inactive",
          province: response.farm_data.province,
          city: response.farm_data.city_municipality,
          address: response.farm_data.address_line ?? "",
        });
        setMembers(
          response.members
            .filter((member) => member.status === "active")
            .map((member) => ({
              id: member.id,
              userId: member.user_id,
              name: member.user_id,
              initials: member.user_id.slice(0, 2).toUpperCase(),
              email: member.user_id,
              role: member.role_id === 1 ? "Owner" : "Member",
              status: "Active",
            })),
        );
        const invitation = response.invitation.find(
          (item) => item.status === "pending",
        );
        setPendingInvitation(
          invitation
            ? {
                id: invitation.invitation_id,
                name: invitation.email ?? invitation.phone ?? "Invited member",
                initials: "IN",
                email: invitation.email ?? invitation.phone ?? "",
                role: "Member",
                status: "Pending",
              }
            : null,
        );
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "We couldn't load the farm settings.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };

    if (farmId) void loadFarmSettings();
    return () => {
      active = false;
    };
  }, [farmId, resolvedFarmName]);

  const updateDetails = <K extends keyof FarmDetailsDraft>(
    field: K,
    value: FarmDetailsDraft[K],
  ) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setPreviewMessage(null);
  };

  const showPreviewMessage = () => {
    setPreviewMessage(t("previewMessage"));
  };

  const confirmDeleteFarm = async (): Promise<boolean> => {
    if (isDeletingFarm) return false;
    if (!farmId) {
      setDeleteFarmError("A farm ID is required to deactivate this farm.");
      return false;
    }

    setIsDeletingFarm(true);
    setDeleteFarmError(null);
    try {
      await supabaseFarmsRepository.softDeleteFarm(farmId);
      setDeleteStep(null);
      return true;
    } catch (error) {
      setDeleteFarmError(
        error instanceof Error
          ? error.message
          : "We couldn't deactivate this farm.",
      );
      return false;
    } finally {
      setIsDeletingFarm(false);
    }
  };

  const cancelDetails = () => {
    if (!farmSettings) return;

    setDetails({
      name: farmSettings.farm_data.farm_name ?? "",
      status: farmSettings.farm_data.is_active ? "Active" : "Inactive",
      province: farmSettings.farm_data.province ?? "",
      city: farmSettings.farm_data.city_municipality ?? "",
      address: farmSettings.farm_data.address_line ?? "",
    });
  };

  const saveDetails = async () => {
    const normalizedDetails = {
      name: details.name.trim(),
      province: details.province.trim(),
      city: details.city.trim(),
      address: details.address.trim(),
    };

    if (
      !normalizedDetails.name ||
      !normalizedDetails.province ||
      !normalizedDetails.city
    ) {
      const message =
        "Farm name, province, and city/municipality are required.";
      setLoadError(message);
      throw new Error(message);
    }

    if (!supabaseFarmsRepository.updateFarm) {
      const message = "This repository cannot update farms.";
      setLoadError(message);
      throw new Error(message);
    }

    const farmData: FarmUpdate = {
      farm_name: normalizedDetails.name,
      province: normalizedDetails.province,
      city_municipality: normalizedDetails.city,
      address_line: normalizedDetails.address || null,
      is_active: details.status === "Active",
    };

    try {
      await supabaseFarmsRepository.updateFarm(farmId, farmData);
      const refreshed =
        await farmProfileRepositoriesImpl.getFarmSetting(farmId);
      setFarmSettings(refreshed);
      setDetails({
        name: refreshed.farm_data.farm_name,
        status: refreshed.farm_data.is_active ? "Active" : "Inactive",
        province: refreshed.farm_data.province,
        city: refreshed.farm_data.city_municipality,
        address: refreshed.farm_data.address_line ?? "",
      });
      setLoadError(null);
      setPreviewMessage(t("savedSuccessfully"));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't update the farm settings.";
      setLoadError(message);
      throw error instanceof Error ? error : new Error(message);
    }
  };
  const inviteMember = async (email: string, roleId: number) => {
    const expiresAt = new Date();
    expiresAt.setUTCDate(expiresAt.getUTCDate() + 14);

    await InvitationRepositoryImp.createInvitation(farmId, {
      roleId,
      email,
      expiresAt,
    });

    setPreviewMessage(t("invitationSent"));
    try {
      const refreshed = await farmProfileRepositoriesImpl.getFarmSetting(farmId);
      const invitation = refreshed.invitation.find(
        (item) =>
          item.status === "pending" &&
          item.email?.toLowerCase() === email.toLowerCase(),
      ) ?? refreshed.invitation.find((item) => item.status === "pending");
      setPendingInvitation(
        invitation
          ? {
              id: invitation.invitation_id,
              name: invitation.email ?? invitation.phone ?? "Invited member",
              initials: "IN",
              email: invitation.email ?? invitation.phone ?? "",
              role: invitation.role_id === 1 ? "Owner" : "Member",
              status: "Pending",
            }
          : null,
      );
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "The invitation was sent, but the farm settings could not be refreshed.",
      );
    }
  };

  const removeMember = async (membershipId: string): Promise<boolean> => {
    if (removingMemberId) return false;

    setRemovingMemberId(membershipId);
    setLoadError(null);
    setSuccessMessage(null);
    setMemberRemovalError(null);
    try {
      await farmProfileRepositoriesImpl.removeMember(membershipId, farmId);
      setMembers((current) =>
        current.filter((member) => member.id !== membershipId),
      );
      setSuccessMessage(t("memberRemoved"));
      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't remove this farm member.";
      setLoadError(message);
      setMemberRemovalError(message);
      return false;
    } finally {
      setRemovingMemberId(null);
    }
  };

  return {
    farm: {
      farmId: farmSettings?.farm_data.farm_id ?? farmId,
      createdBy: farmSettings?.farm_data.created_by ?? "",
      createdAt: farmSettings?.farm_data.created_at ?? "",
      updatedAt: farmSettings?.farm_data.updated_at ?? "",
    },
    details,
    isLoading,
    loadError,
    members,
    pendingInvitation,
    currentUserId,
    removingMemberId,
    deleteStep,
    isDeletingFarm,
    deleteFarmError,
    previewMessage,
    successMessage,
    memberRemovalError,
    inviteMember,
    removeMember,
    cancelDetails,
    saveDetails,
    updateDetails,
    showPreviewMessage,
    clearPreviewMessage: () => setPreviewMessage(null),
    clearSuccessMessage: () => setSuccessMessage(null),
    openDeleteDialog: () => {
      setPreviewMessage(null);
      setDeleteFarmError(null);
      setDeleteStep(1);
    },
    continueDeleteReview: () => setDeleteStep(2),
    closeDeleteDialog: () => {
      if (isDeletingFarm) return;
      setDeleteFarmError(null);
      setDeleteStep(null);
    },
    confirmDeleteFarm,
  };
}
