export type MembershipStatus = "active" | "removed";

export type InvitationStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "expired"
  | "cancelled";

export interface FarmResponse {
  farm_id: string;
  farm_name: string;
  created_by: string | null;
  province: string;
  city_municipality: string;
  address_line: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatedInvitationResponse {
  invitation_id: string;
  farm_id: string;
  role_id: number;
  invited_by: string;
  email: string | null;
  phone: string | null;
  status: InvitationStatus;
  expires_at: string;
  created_at: string;
  accepted_at: string | null;
}

export interface FarmMembershipResponse {
  id: string;
  user_id: string;
  farm_id: string;
  role_id: number;
  invitation_id: string | null;
  status: MembershipStatus;
  joined_at: string;
  updated_at: string;
}

export interface FarmGeneralSettings {
  farm_data: FarmResponse;
  members: FarmMembershipResponse[];
  invitation: CreatedInvitationResponse[];
}