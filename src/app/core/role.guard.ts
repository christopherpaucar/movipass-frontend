import { CanMatchFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

// Basic role guard: para modo visual, permite acceso si hay token mock
export const roleGuard = (roles: string[]): CanMatchFn => {
  return () => {
    const auth = inject(AuthService);
    const token = auth.getToken();
    if (!token) return false;
    
    // Si es un token mock, permitir acceso (modo visual)
    if (token.startsWith('mock_token_')) {
      return true;
    }
    
    // Si es un JWT real, decodificarlo
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userRoles: string[] = payload?.roles || [];
      return roles.some((r) => userRoles.includes(r));
    } catch (e) {
      return false;
    }
  };
};
