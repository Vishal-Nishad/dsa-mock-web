
import { createContext } from "react";

import type {
  LoginRequest,
  RegisterRequest,
  UserResponse,
} from "../types/auth.types";

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";

export interface AuthContextValue {
  user: UserResponse | null;
  status: AuthStatus;
  isAuthenticated: boolean;

  login: (payload: LoginRequest) => Promise<UserResponse>;

  register: (payload: RegisterRequest) => Promise<UserResponse>;

  logout: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextValue | null>(null);
