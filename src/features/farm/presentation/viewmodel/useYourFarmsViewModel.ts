// VIEWMODEL: holds the page state and the actions. No JSX here.
// The View reads values from this hook and calls its functions, nothing else.
import { useCallback, useEffect, useState } from "react";
import type { YourFarmsDeps } from "../../model/repositories/FarmsRepository";
import type { FarmItem, LoadStatus } from "../../model/entities/FarmItem";
import {
  InvitationStatus,
  toInvitationItem,
  type InvitationItem,
} from "../../model/entities/InvitationItem";


export function useYourFarmsViewModel(deps: YourFarmsDeps) {
  const repository = deps.repository ?? deps.gateway;
  if (!repository) {
    throw new Error("A farm repository or gateway is required.");
  }
  const { invitationRepository } = deps;
  const { navigate } = deps;
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [farms, setFarms] = useState<FarmItem[]>([]);
  const [invitations, setInvitations] = useState<InvitationItem[]>([]);
  const [invitationsOpen, setInvitationsOpen] = useState(true);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedInvitation, setSelectedInvitation] = useState<InvitationItem | null>(null);
  const [invitationToken, setInvitationToken] = useState<string | null>(null);
  const [isInvitationDetailsLoading, setIsInvitationDetailsLoading] = useState(false);
  const [invitationDetailsError, setInvitationDetailsError] = useState<string | null>(null);
  const [farmFormOpen, setFarmFormOpen] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [myFarms, pending] = await Promise.all([
        repository.getMyFarms(),
        invitationRepository.getPendingInvitations(),
      ]);
      setFarms(myFarms);
      setInvitations(
        pending.invitations
          .filter((invitation) => invitation.status === InvitationStatus.PENDING)
          .map(toInvitationItem),
      );
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [invitationRepository, repository]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!selectedInvitation) {
      return;
    }

    let cancelled = false;
    setInvitationToken(null);
    setInvitationDetailsError(null);
    setIsInvitationDetailsLoading(true);

    void invitationRepository
      .getInvitation(selectedInvitation.id)
      .then(({ invitation_token: token }) => {
        if (!cancelled) {
          setInvitationToken(token);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setInvitationDetailsError(
            "We couldn't load this invitation. Check your connection and try again.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsInvitationDetailsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [invitationRepository, selectedInvitation]);

  const respond = useCallback(
    async (
      invitationId: string,
      answer: "accept" | "decline",
      token?: string,
    ) => {
      setActionError(null);
      setBusyIds((ids) => [...ids, invitationId]);
      try {
        if (answer === "accept") {
          const invitationToken =
            token ?? (await invitationRepository.getInvitation(invitationId)).invitation_token;
          if (!invitationToken) {
            throw new Error("An invitation token is required to accept.");
          }
          await invitationRepository.acceptInvitation(invitationToken);
          setFarms(await repository.getMyFarms()); // the new farm shows up in the list
        } else {
          const invitationToken =
            token ?? (await invitationRepository.getInvitation(invitationId)).invitation_token;
          if (!invitationToken) {
            throw new Error("An invitation token is required to decline.");
          }
          await invitationRepository.declineInvitation({
            invitationToken,
          });
        }
        setInvitations((list) => list.filter((i) => i.id !== invitationId));
        setSelectedInvitation(null);
      } catch {
        setActionError(
          "We couldn't update this invitation. Check your connection and try again.",
        );
      } finally {
        setBusyIds((ids) => ids.filter((id) => id !== invitationId));
      }
    },
    [invitationRepository, repository],
  );
  const isInvitationBusy = (invitationId: string) => busyIds.includes(invitationId);

  return {
    // state for the View to show
    status,
    farms,
    invitations,
    pendingCount: invitations.length,
    isEmpty: farms.length === 0,
    invitationsOpen,
    actionError,
    selectedInvitation,
    isInvitationDetailsLoading,
    invitationDetailsError,
    invitationActionBusy: selectedInvitation ? isInvitationBusy(selectedInvitation.id) : false,
    canAcceptInvitation: invitationToken !== null,
    farmFormOpen,

    // actions the View can call
    retry: load,
    showFarmForm: () => setFarmFormOpen(true),
    hideFarmForm: () => setFarmFormOpen(false),
    toggleInvitations: () => setInvitationsOpen((open) => !open),
    selectInvitation: (invitation: InvitationItem) => {
      setActionError(null);
      setInvitationToken(null);
      setInvitationDetailsError(null);
      setIsInvitationDetailsLoading(true);
      setSelectedInvitation(invitation);
    },
    closeInvitation: () => {
      if (!busyIds.length) {
        setInvitationToken(null);
        setInvitationDetailsError(null);
        setIsInvitationDetailsLoading(false);
        setSelectedInvitation(null);
      }
    },
    acceptInvitation: () => {
      if (selectedInvitation && invitationToken) {
        void respond(selectedInvitation.id, "accept", invitationToken);
      }
    },
    declineInvitation: () => {
      if (selectedInvitation) {
        void respond(
          selectedInvitation.id,
          "decline",
          invitationToken ?? undefined,
        );
      }
    },
    acceptInvitationById: (invitationId: string) => {
      void respond(invitationId, "accept");
    },
    declineInvitationById: (invitationId: string) => {
      void respond(invitationId, "decline");
    },
    isInvitationBusy,
    openFarm: (farmId: string) => navigate(`/farms/${farmId}/dashboard`),
    createFarm: () => navigate("/farms/new"),
  };
}

export type YourFarmsViewModel = ReturnType<typeof useYourFarmsViewModel>;
