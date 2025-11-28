import { CanMatchFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

// Role guard: verifica que el usuario tenga uno de los roles permitidos
export const roleGuard = (roles: string[]): CanMatchFn => {
  return () => {
    const auth = inject(AuthService);
    const token = auth.getToken();
    if (!token) return false;
    
    // Si es un token mock, verificar rol del usuario actual
    if (token.startsWith('mock_token_')) {
      const currentUser = auth.getCurrentUser();
      if (!currentUser) return false;
      
      // SuperAdmin tiene acceso a todo
      if (currentUser.role === 'superadmin') return true;
      
      // Verificar si el rol del usuario está en los roles permitidos
      return roles.includes(currentUser.role);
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
