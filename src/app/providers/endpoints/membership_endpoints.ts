export class MembershipEndpoints {
  static readonly get = (membershipId: string) =>
    `/memberships/${membershipId}`;

  static readonly removeMember = (membershipId: string, farmId: string) =>
    `/me/farms/${farmId}/memberships/${membershipId}`;
}
