// ============================================================
// User types
// ============================================================

export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  createdAt: string; // ISO date string
}

export interface AuthTokens {
  accessToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface UpdateProfileRequest {
  username?: string;
  avatarUrl?: string;
}
