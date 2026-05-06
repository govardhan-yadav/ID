export interface AuthResponse {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  role: string;
}

export interface UserProfile {
  userId: string;
  email: string;
  name: string;
  role: string;
}
