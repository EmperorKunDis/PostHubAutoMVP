import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, catchError, of } from 'rxjs';

/**
 * Auth guard for protected routes.
 *
 * On page refresh, user state is cleared from memory.
 * This guard will attempt to restore the user from the HTTP-only cookie
 * by calling /me endpoint.
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // If user is already authenticated in memory, allow access
  if (authService.isAuthenticated()) {
    return true;
  }

  // Otherwise, try to restore user from HTTP-only cookie
  // The backend will validate the access_token cookie and return user data
  return authService.getCurrentUser().pipe(
    map((response) => {
      if (response.status === 'success') {
        // User authenticated via cookie, allow access
        return true;
      }
      // No valid cookie, redirect to login
      router.navigate(['/auth/login']);
      return false;
    }),
    catchError(() => {
      // Error restoring user, redirect to login
      router.navigate(['/auth/login']);
      return of(false);
    })
  );
};

/**
 * Guest guard for auth pages (login, register).
 *
 * Redirects authenticated users to dashboard.
 */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // If user is already authenticated in memory, redirect to dashboard
  if (authService.isAuthenticated()) {
    router.navigate(['/app']);
    return false;
  }

  // Otherwise, try to restore user from HTTP-only cookie
  return authService.getCurrentUser().pipe(
    map((response) => {
      if (response.status === 'success') {
        // User authenticated via cookie, redirect to dashboard
        router.navigate(['/app']);
        return false;
      }
      // No valid cookie, allow access to auth pages
      return true;
    }),
    catchError(() => {
      // Error restoring user, allow access to auth pages
      return of(true);
    })
  );
};
