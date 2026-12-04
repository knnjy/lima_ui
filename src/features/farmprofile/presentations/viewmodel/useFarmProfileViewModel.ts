import { useState } from "react";
import {
  farmProfilePreview,
  type FarmProfileMember,
} from "../../model/farmProfilePreview";

export interface FarmDetailsDraft {
  name: string;
  status: string;
  province: string;
  city: string;
  address: string;
}

export function useFarmProfileViewModel() {
  const initialDetails: FarmDetailsDraft = {
    name: farmProfilePreview.name,
    status: farmProfilePreview.status,
    province: farmProfilePreview.province,
    city: farmProfilePreview.city,
    address: farmProfilePreview.address,
  };
  const [details, setDetails] = useState(initialDetails);
  const [deleteStep, setDeleteStep] = useState<1 | 2 | null>(null);
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);

  const updateDetails = <K extends keyof FarmDetailsDraft>(
    field: K,
    value: FarmDetailsDraft[K],
  ) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setPreviewMessage(null);
  };

  const showPreviewMessage = () => {
    setPreviewMessage("Design preview");
  };

  const confirmDeletePreview = () => {
    setDeleteStep(null);
    setPreviewMessage("Design preview only. Nothing was deleted.");
  };

  return {
    farm: farmProfilePreview,
    details,
    members: farmProfilePreview.members as FarmProfileMember[],
    pendingInvitation: farmProfilePreview.pendingInvitation,
    deleteStep,
    previewMessage,
    updateDetails,
    showPreviewMessage,
    clearPreviewMessage: () => setPreviewMessage(null),
    openDeleteDialog: () => {
      setPreviewMessage(null);
      setDeleteStep(1);
    },
    continueDeleteReview: () => setDeleteStep(2),
    closeDeleteDialog: () => setDeleteStep(null),
    confirmDeletePreview,
  };
}
