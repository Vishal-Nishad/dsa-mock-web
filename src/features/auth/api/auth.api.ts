import { apiClient } from "../../../lib/api/client";

import type {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  UserResponse,
} from "../types/auth.types";

export const authApi = {
  register: async (
    payload: RegisterRequest,
  ): Promise<UserResponse> => {
    const { data } = await apiClient.post<UserResponse>(
      "/auth/register",
      payload,
    );

    return data;
  },

  login: async (
    payload: LoginRequest,
  ): Promise<TokenResponse> => {
    const { data } = await apiClient.post<TokenResponse>(
      "/auth/login",
      payload,
    );

    return data;
  },

  me: async (): Promise<UserResponse> => {
    const { data } =
      await apiClient.get<UserResponse>("/auth/me");

    return data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post("/auth/logout");
  },
};