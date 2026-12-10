import axios, {
  type InternalAxiosRequestConfig,
} from "axios";
import type { TokenResponse, UserResponse } from "../../features/auth/types/auth.types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;
let bootstrapPromise: Promise<UserResponse | null> | null = null;
let authFailureHandler: (() => void) | null = null;

declare module "axios" {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setAuthFailureHandler(handler: () => void) {
  authFailureHandler = handler;

  return () => {
    if (authFailureHandler === handler) {
      authFailureHandler = null;
    }
  };
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

export async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<TokenResponse>(
        `${API_BASE_URL}/auth/refresh`,
        null,
        { withCredentials: true },
      )
      .then(({ data }) => {
        setAccessToken(data.access_token);
        return data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

const AUTH_ENDPOINTS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as
      | InternalAxiosRequestConfig
      | undefined;

    const isAuthEndpoint = AUTH_ENDPOINTS.some((endpoint) =>
      originalRequest?.url?.includes(endpoint),
    );

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newToken = await refreshAccessToken();

      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      setAccessToken(null);
      authFailureHandler?.();

      return Promise.reject(refreshError);
    }
  },
);

export function bootstrapAuth(): Promise<UserResponse | null> {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      try {
        await refreshAccessToken();

        const { data } =
          await apiClient.get<UserResponse>("/auth/me");

        return data;
      } catch {
        setAccessToken(null);
        return null;
      }
    })();
  }

  return bootstrapPromise;
}