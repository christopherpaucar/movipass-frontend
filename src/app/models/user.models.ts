/**
 * User-related models and interfaces
 */

export type UserRole = 'superadmin' | 'admin' | 'cooperative' | 'clerk' | 'user';

export interface ThemeConfig {
  primary: string;
  secondary: string;
  accent: string;
  background?: string;
  surface?: string;
}

export interface User {
  id: string;
  dni: string;
  name: string;
  last_name: string;
  email: string;
  phone: string;
  address?: string;
  role: UserRole;
  cooperative_id?: string;
  theme?: ThemeConfig;
  created_at: Date;
  updated_at: Date;
}

export interface UserCreateDto {
  dni: string;
  name: string;
  last_name: string;
  email: string;
  phone: string;
  address?: string;
  password: string;
  role: UserRole;
  cooperative_id?: string;
  theme?: ThemeConfig;
}

export interface UserUpdateDto {
  name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  role?: UserRole;
  cooperative_id?: string;
  theme?: ThemeConfig;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: User;
  expiresIn?: number;
}

