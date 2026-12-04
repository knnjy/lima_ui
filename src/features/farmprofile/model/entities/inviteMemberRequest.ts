export interface InviteMemberRequest {
    roleId: number;
    email: string;
    expiresAt: Date;
}