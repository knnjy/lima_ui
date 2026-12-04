import { apiClient } from "../../../../app/providers/clients/api_client";
import { InvitationEndpoints } from "../../../../app/providers/endpoints/InvitationEndpoints";
import type {
  declineInvitation,
  FarmInvitationDetailsResponse,
  FarmInvitationListResponse,
} from "../entities/InvitationItem";
import type { InvitationRepository } from "./InvitationRepository";

export const InvitationRepositoryImp: InvitationRepository = {
  async getPendingInvitations() {
    const data = await apiClient.get<FarmInvitationListResponse>(
      InvitationEndpoints.getInvitations,
    );
    return data;
  },
  async getInvitation(invitationId: string) {
    return apiClient.get<FarmInvitationDetailsResponse>(
      InvitationEndpoints.get(invitationId),
    );
  },
  
  async acceptInvitation(invitationToken: string) {
    await apiClient.post<void>(InvitationEndpoints.accept, {
      invitation_token: invitationToken,
    });
  },

  async declineInvitation(invitationToken: declineInvitation) {
    await apiClient.post<void>(InvitationEndpoints.decline, {
      invitation_token: invitationToken.invitationToken,
    });
  }
};