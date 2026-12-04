import type {
    declineInvitation,
    FarmInvitationDetailsResponse,
    FarmInvitationListResponse,
} from "../entities/InvitationItem";
import type { InviteMemberRequest } from "../../../farmprofile/model/entities/inviteMemberRequest";

export interface InvitationRepository {
    getPendingInvitations(): Promise<FarmInvitationListResponse>;
    getInvitation(invitationId: string): Promise<FarmInvitationDetailsResponse>;

    createInvitation(farmId: string, data: InviteMemberRequest): Promise<void>;

    acceptInvitation(invitationToken: string): Promise<void>;
    declineInvitation(invitationToken: declineInvitation): Promise<void>;
}