import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export function getHomeRouteForRole(role?: string | null): string {
  if (role === 'admin') return '/admin';
  if (role === 'psychologist') return '/psychologist/dashboard';
  return '/dashboard';
}

// RG01: Un utilisateur doit posseder un compte pour acceder a son espace personnel
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/auth/login']);
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree([getHomeRouteForRole(auth.currentUser()?.role)]);
};

// RG02: Acces reserve aux utilisateurs standards (espace personnel patient)
export const userGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated() && auth.currentUser()?.role === 'user') {
    return true;
  }
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }
  return router.createUrlTree([getHomeRouteForRole(auth.currentUser()?.role)]);
};

// RG02 & RG08: Seuls les administrateurs autorises peuvent acceder a l'administration
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated() && auth.isAdmin()) {
    return true;
  }
  return router.createUrlTree([getHomeRouteForRole(auth.currentUser()?.role)]);
};

// RG02: Acces reserve au role psychologue
export const psychologistGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated() && auth.isPsychologist()) {
    return true;
  }
  return router.createUrlTree([getHomeRouteForRole(auth.currentUser()?.role)]);
};
