import { Injectable, inject } from '@angular/core';
import { of } from 'rxjs';
import { delay, tap, map } from 'rxjs/operators';
import { UserService, User } from './user.service';
import { ThemeService } from './theme.service';

const TOKEN_KEY = 'movipass_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userService = inject(UserService);
  private themeService = inject(ThemeService);
  private hasLocal = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  login(credentials: { email: string; password: string }) {
    // SOLO VISUAL - Busca usuario en la lista o crea uno temporal
    return of(credentials).pipe(
      delay(500),
      map(() => {
        const users = this.userService.getAllUsers();
        let user = users.find(u => u.email === credentials.email);
        
        // Si no existe, crear usuario temporal (solo para demo)
        if (!user) {
          user = {
            id: `user-${Date.now()}`,
            dni: '0000000000',
            name: 'Usuario',
            last_name: 'Demo',
            email: credentials.email,
            role: 'admin',
            theme: {
              primary: '#1e40af',
              secondary: '#3b82f6',
              accent: '#10b981'
            }
          };
        }

        // Si es superadmin, usar el superadmin por defecto
        if (credentials.email === 'superadmin@movipass.com') {
          const superAdmin = users.find(u => u.role === 'superadmin');
          if (superAdmin) {
            user = superAdmin;
          }
        }

        this.userService.setCurrentUser(user);
        
        // Aplicar tema del usuario
        if (user.theme) {
          this.themeService.setTheme({
            primary: user.theme.primary,
            secondary: user.theme.secondary,
            accent: user.theme.accent,
            background: '#f5f7fa',
            surface: '#ffffff'
          });
        }

        return {
          accessToken: `mock_token_${Date.now()}`,
          user
        };
      }),
      tap((res) => {
        if (res?.accessToken && this.hasLocal) {
          localStorage.setItem(TOKEN_KEY, res.accessToken);
        }
      })
    );
  }

  logout() {
    if (this.hasLocal) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('movipass_current_user');
    }
  }

  getToken() {
    return this.hasLocal ? localStorage.getItem(TOKEN_KEY) : null;
  }

  isAuthenticated() {
    const token = this.getToken();
    return !!token && token.startsWith('mock_token_');
  }

  getCurrentUser(): User | null {
    return this.userService.getCurrentUser();
  }

  isSuperAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'superadmin';
  }
}
