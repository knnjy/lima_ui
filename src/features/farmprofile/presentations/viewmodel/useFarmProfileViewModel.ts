import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  farmProfilePreview,
  type FarmDetailsDraft,
} from "../../model/farmProfilePreview";

export function useFarmProfileViewModel(realFarmName?: string) {
  const { t } = useTranslation("farmProfile");
  const resolvedFarmName = realFarmName?.trim();
  const initialDetails: FarmDetailsDraft = {
    name: resolvedFarmName || farmProfilePreview.name,
    status: farmProfilePreview.status,
    province: farmProfilePreview.province,
    city: farmProfilePreview.city,
    address: farmProfilePreview.address,
  };
  const [details, setDetails] = useState(initialDetails);
  const [deleteStep, setDeleteStep] = useState<1 | 2 | null>(null);
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!resolvedFarmName) return;
    setDetails((current) =>
      current.name === farmProfilePreview.name
        ? { ...current, name: resolvedFarmName }
        : current,
    );
  }, [resolvedFarmName]);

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

  const confirmDeletePreview = () => {
    setDeleteStep(null);
    setPreviewMessage(t("deletePreviewMessage"));
  };

  return {
    farm: farmProfilePreview,
    details,
    members: farmProfilePreview.members,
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
