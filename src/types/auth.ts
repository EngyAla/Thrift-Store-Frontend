export interface User {
  id: string;
  fullName: string;
  email: string;
  city: string | null;
  country: string | null;
  profileImageUrl: string | null;
  role?: string;
  roleLabel?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthSessionPayload extends SessionTokens {
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface UpdateProfileInput {
  fullName?: string;
  email?: string;
  city?: string | null;
}
