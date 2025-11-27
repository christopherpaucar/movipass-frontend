import { Injectable } from '@angular/core';

export interface User {
  id: string;
  dni: string;
  name: string;
  last_name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'clerk' | 'client';
  cooperativeId?: string;
  theme?: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

const USERS_KEY = 'movipass_users';
const CURRENT_USER_KEY = 'movipass_current_user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private hasLocal = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  constructor() {
    this.initializeUsers();
  }

  private initializeUsers() {
    if (!this.hasLocal) return;

    const existing = localStorage.getItem(USERS_KEY);
    if (!existing) {
      // Crear superadmin por defecto
      const superAdmin: User = {
        id: 'superadmin-1',
        dni: '9999999999',
        name: 'Super',
        last_name: 'Administrador',
        email: 'superadmin@movipass.com',
        role: 'superadmin',
        theme: {
          primary: '#1e40af',
          secondary: '#3b82f6',
          accent: '#10b981'
        }
      };
      this.saveUsers([superAdmin]);
    }
  }

  getCurrentUser(): User | null {
    if (!this.hasLocal) return null;
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  setCurrentUser(user: User) {
    if (this.hasLocal) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }
  }

  getAllUsers(): User[] {
    if (!this.hasLocal) return [];
    const usersStr = localStorage.getItem(USERS_KEY);
    if (usersStr) {
      try {
        return JSON.parse(usersStr);
      } catch {
        return [];
      }
    }
    return [];
  }

  createUser(user: Omit<User, 'id'>): User {
    const users = this.getAllUsers();
    const newUser: User = {
      ...user,
      id: `user-${Date.now()}`,
      theme: user.theme || {
        primary: '#1e40af',
        secondary: '#3b82f6',
        accent: '#10b981'
      }
    };
    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): void {
    const users = this.getAllUsers();
    const index = users.findIndex(u => u.id === id);
    if (index > -1) {
      users[index] = { ...users[index], ...updates };
      this.saveUsers(users);
      
      // Si es el usuario actual, actualizar también
      const current = this.getCurrentUser();
      if (current && current.id === id) {
        this.setCurrentUser(users[index]);
      }
    }
  }

  deleteUser(id: string): void {
    const users = this.getAllUsers().filter(u => u.id !== id);
    this.saveUsers(users);
  }

  isSuperAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'superadmin';
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin' || user?.role === 'superadmin';
  }

  private saveUsers(users: User[]) {
    if (this.hasLocal) {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  }
}

