export interface FarmProfileMember {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  status: "Active" | "Pending";
}

export interface FarmDetailsDraft {
  name: string;
  status: string;
  province: string;
  city: string;
  address: string;
}

export const farmProfilePreview = {
  farmId: "F-001",
  name: "Willow Creek",
  status: "Active",
  province: "Cavite",
  city: "Silang",
  address: "Santa Rosa-Tagaytay Road",
  createdBy: "Farm owner",
  createdAt: "May 14, 2024",
  updatedAt: "January 18, 2025",
  members: [
    {
      id: "owner",
      name: "Farm owner",
      email: "owner@example.com",
      initials: "FO",
      role: "Owner",
      status: "Active",
    },
    {
      id: "manager",
      name: "Farm manager",
      email: "manager@example.com",
      initials: "FM",
      role: "Manager",
      status: "Active",
    },
    {
      id: "member",
      name: "Farm member",
      email: "member@example.com",
      initials: "FM",
      role: "Member",
      status: "Active",
    },
  ] satisfies FarmProfileMember[],
  pendingInvitation: {
    id: "pending-invitation",
    name: "Invited member",
    email: "invite@example.com",
    initials: "IM",
    role: "Member",
    status: "Pending" as const,
  },
};

// Design preview only. Replace with API data.
