import type {
    FarmInvitationDetailsResponse,
    FarmInvitationListResponse,
} from "../entities/InvitationItem";

export interface InvitationRepository {
    getPendingInvitations(): Promise<FarmInvitationListResponse>;

    getInvitation(invitationId: string): Promise<FarmInvitationDetailsResponse>;

    acceptInvitation(invitationToken: string): Promise<void>;
}