export type UserRole = "donor" | "recipient" | "admin";

export type AuthUser = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  nic: string;
  role: UserRole;
  district: string;
};

export type AuthResponse = {
  message: string;
  token: string;
  user: AuthUser;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  nic: string;
  role: "donor" | "recipient";
  district: string;
};

export type DonorProfile = {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  nic: string;
  role: UserRole;
  district: string;
  bloodGroup: "O" | "A" | "B" | "AB";
  age: number;
  gender: string;
  donorType: string;
  healthStatus: "excellent" | "good" | "fair" | "poor" | "unfit";
  hlaData: "high" | "medium" | "low" | "unknown";
  crossmatchStatus: "negative" | "pending" | "positive";
  kidneyFunctionStatus: string;
  infectionScreeningStatus: string;
  consentStatus: boolean;
  hospitalName: string;
  availabilityStatus: "available" | "pending" | "unavailable";
  createdAt: string;
  updatedAt: string;
};

export type RecipientProfile = {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  nic: string;
  role: UserRole;
  district: string;
  bloodGroup: "O" | "A" | "B" | "AB";
  age: number;
  gender: string;
  urgencyLevel: "critical" | "high" | "medium" | "low";
  hlaData: "high" | "medium" | "low" | "unknown";
  crossmatchStatus: "negative" | "pending" | "positive";
  dialysisStatus: string;
  waitingTimeMonths: number;
  medicalReadinessStatus: "fit" | "pending" | "unfit";
  hospitalName: string;
  createdAt: string;
  updatedAt: string;
};

export type MatchItem = {
  id?: number;
  donor?: {
    name: string;
    district: string;
    bloodGroup: string;
  };
  recipient?: {
    name: string;
    district: string;
    bloodGroup: string;
  };
  donorProfileId?: number;
  recipientProfileId?: number;
  compatibilityScore: number;
  matchStatus: string;
  matchReason: string;
  reviewedByAdmin?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

