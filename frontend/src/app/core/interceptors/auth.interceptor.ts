import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpErrorResponse,
} from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Auth interceptor for HTTP-only cookie-based authentication.
 *
 * SECURITY: This interceptor does NOT add Authorization headers because:
 * 1. Tokens are stored in HTTP-only cookies (not accessible by JavaScript)
 * 2. Cookies are sent automatically by browser with withCredentials: true
 *
 * The interceptor's job is:
 * 1. Ensure withCredentials is set for API requests
 * 2. Handle 401 errors by attempting token refresh
 */
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService);

  // Clone request with credentials for cookie-based auth
  const authReq = req.clone({
    withCredentials: true,
  });

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/')) {
        // Try to refresh the token using the refresh_token cookie
        return authService.refreshToken().pipe(
          switchMap((response) => {
            if (response.status === 'success') {
              // Retry the original request - cookies will be sent automatically
              return next(authReq);
            }
            return throwError(() => error);
          }),
          catchError(() => {
            authService.logout();
            return throwError(() => error);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
