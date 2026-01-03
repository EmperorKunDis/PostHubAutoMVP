import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Dashboard Redirect Guard
 *
 * Automatically redirects users to their role-specific dashboard.
 * Used on /app root path to determine which dashboard to show.
 *
 * Role → Dashboard mapping:
 * - admin → /app/dashboard/admin
 * - manager → /app/dashboard/manager
 * - marketer → /app/dashboard/marketer
 * - supervisor → /app/dashboard (default)
 */
export const dashboardRedirectGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const user = authService.user();

  if (!user) {
    // User not authenticated, let authGuard handle it
    return true;
  }

  // Map roles to dashboard routes
  const roleRoutes: Record<string, string> = {
    admin: '/app/dashboard/admin',
    manager: '/app/dashboard/manager',
    marketer: '/app/dashboard/marketer',
    supervisor: '/app/dashboard',
  };

  const targetRoute = roleRoutes[user.role] || '/app/dashboard';

  // Redirect to role-specific dashboard
  router.navigate([targetRoute]);
  return false;
};
