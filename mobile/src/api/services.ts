import { apiClient } from "./client";
import type {
  AuthResponse,
  DonorProfile,
  MatchItem,
  RecipientProfile,
  RegisterPayload,
} from "../types/api";

type DonorProfilePayload = Omit<
  DonorProfile,
  "id" | "userId" | "email" | "nic" | "role" | "createdAt" | "updatedAt"
>;

type RecipientProfilePayload = Omit<
  RecipientProfile,
  "id" | "userId" | "email" | "nic" | "role" | "createdAt" | "updatedAt"
>;

export const authApi = {
  login: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);

    return data;
  },
  register: async (payload: RegisterPayload) => {
    const { data } = await apiClient.post<AuthResponse>("/auth/register", payload);

    return data;
  },
};

export const donorProfileApi = {
  getMine: async () => {
    const { data } = await apiClient.get<{ profile: DonorProfile }>(
      "/profiles/donor/me",
    );

    return data.profile;
  },
  createMine: async (payload: DonorProfilePayload) => {
    const { data } = await apiClient.post<{ profile: DonorProfile }>(
      "/profiles/donor/me",
      payload,
    );

    return data.profile;
  },
  updateMine: async (payload: DonorProfilePayload) => {
    const { data } = await apiClient.put<{ profile: DonorProfile }>(
      "/profiles/donor/me",
      payload,
    );

    return data.profile;
  },
};

export const recipientProfileApi = {
  getMine: async () => {
    const { data } = await apiClient.get<{ profile: RecipientProfile }>(
      "/profiles/recipient/me",
    );

    return data.profile;
  },
  createMine: async (payload: RecipientProfilePayload) => {
    const { data } = await apiClient.post<{ profile: RecipientProfile }>(
      "/profiles/recipient/me",
      payload,
    );

    return data.profile;
  },
  updateMine: async (payload: RecipientProfilePayload) => {
    const { data } = await apiClient.put<{ profile: RecipientProfile }>(
      "/profiles/recipient/me",
      payload,
    );

    return data.profile;
  },
};

export const matchApi = {
  generate: async () => {
    const { data } = await apiClient.post<{ matches: MatchItem[]; total: number }>(
      "/matches/generate",
    );

    return data;
  },
  listMine: async () => {
    const { data } = await apiClient.get<{ matches: MatchItem[]; total: number }>(
      "/matches/me",
    );

    return data;
  },
};
