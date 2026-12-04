export interface FarmDetailsDraft {
  name: string;
  status: "Active" | "Inactive";
  province: string;
  city: string;
  address: string;
}

export interface FarmProfileMember {
  id: string;
  userId?: string;
  name: string;
  initials: string;
  email: string;
  role: "Owner" | "Manager" | "Member";
  status: "Active" | "Pending";
}
