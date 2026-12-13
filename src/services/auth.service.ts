import { apiClient, sessionClient } from "./api-client";
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  User,
} from "@/types/auth";

export const authService = {
  /** Creates the server session (httpOnly cookies) and returns the profile. */
  login: (input: LoginInput) => sessionClient.post<{ user: User }>("/login", input),

  register: (input: RegisterInput) => sessionClient.post<{ user: User }>("/register", input),

  logout: () => sessionClient.post<void>("/logout"),

  currentUser: () => sessionClient.get<{ user: User | null }>(""),

  forgotPassword: (input: ForgotPasswordInput) =>
    apiClient.post<{ message: string }>("/auth/forgot-password", input),

  resetPassword: (input: ResetPasswordInput) =>
    apiClient.post<void>("/auth/reset-password", input),
};
