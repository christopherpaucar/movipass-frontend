import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { tap } from 'rxjs/operators';

const TOKEN_KEY = 'movipass_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private hasLocal = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  login(credentials: { email: string; password: string }) {
    return this.api.post<{ accessToken: string; roles?: string[] }>('/auth/login', credentials).pipe(
      tap((res) => {
        if (res?.accessToken && this.hasLocal) {
          localStorage.setItem(TOKEN_KEY, res.accessToken);
        }
      })
    );
  }

  logout() {
    if (this.hasLocal) localStorage.removeItem(TOKEN_KEY);
  }

  getToken() {
    return this.hasLocal ? localStorage.getItem(TOKEN_KEY) : null;
  }

  isAuthenticated() {
    // Para modo visual: aceptar cualquier token (incluido mock)
    const token = this.getToken();
    return !!token && token.startsWith('mock_token_');
  }
}
