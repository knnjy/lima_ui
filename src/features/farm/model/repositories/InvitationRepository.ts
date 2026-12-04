import type {
    declineInvitation,
    FarmInvitationDetailsResponse,
    FarmInvitationListResponse,
} from "../entities/InvitationItem";

export interface InvitationRepository {
    getPendingInvitations(): Promise<FarmInvitationListResponse>;

    getInvitation(invitationId: string): Promise<FarmInvitationDetailsResponse>;

    acceptInvitation(invitationToken: string): Promise<void>;

    declineInvitation(invitationToken: declineInvitation): Promise<void>;
}