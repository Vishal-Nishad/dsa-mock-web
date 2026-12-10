
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  AuthContext,
  type AuthStatus,
} from "./AuthContext";

import type { AuthContextValue } from "./AuthContext";

import {
  bootstrapAuth,
  setAccessToken,
  setAuthFailureHandler,
} from "../../../lib/api/client";

import { authApi } from "../api/auth.api";

import type {
  LoginRequest,
  RegisterRequest,
  UserResponse,
} from "../types/auth.types";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserResponse | null>(null);

  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    const cleanup = setAuthFailureHandler(() => {
      setAccessToken(null);
      setUser(null);
      setStatus("unauthenticated");
    });

    let active = true;

    bootstrapAuth().then((currentUser) => {
      if (!active) return;

      setUser(currentUser);

      setStatus(
        currentUser ? "authenticated" : "unauthenticated",
      );
    });

    return () => {
      active = false;
      cleanup();
    };
  }, []);

  const login = useCallback(
    async (payload: LoginRequest): Promise<UserResponse> => {
      const tokenResponse = await authApi.login(payload);

      setAccessToken(tokenResponse.access_token);

      try {
        const currentUser = await authApi.me();

        setUser(currentUser);
        setStatus("authenticated");

        return currentUser;
      } catch (error) {
        setAccessToken(null);
        setUser(null);
        setStatus("unauthenticated");

        throw error;
      }
    },
    [],
  );

  const register = useCallback(
    async (payload: RegisterRequest): Promise<UserResponse> => {
      return authApi.register(payload);
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      setAccessToken(null);
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  const contextValue: AuthContextValue = {
    user,
    status,
    isAuthenticated: status === "authenticated",
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}
