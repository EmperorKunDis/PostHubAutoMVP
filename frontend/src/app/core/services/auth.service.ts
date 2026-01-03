import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of } from 'rxjs';
import {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ApiResponse,
} from '../models';

/**
 * Authentication service using HTTP-only cookies.
 *
 * SECURITY: No localStorage usage - tokens are stored in HTTP-only cookies
 * that cannot be accessed by JavaScript (XSS protection).
 *
 * User state is kept in memory only (Angular signals).
 * On page refresh, the auth guard will call /me to restore user state
 * from the cookie automatically.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // Memory-only state (no localStorage)
  private userSignal = signal<User | null>(null);
  private isAuthenticatedSignal = signal<boolean>(false);

  user = this.userSignal.asReadonly();
  isAuthenticated = this.isAuthenticatedSignal.asReadonly();

  isAdmin = computed(() => this.userSignal()?.role === 'admin');
  isManager = computed(() => this.userSignal()?.role === 'manager');
  isMarketer = computed(() => this.userSignal()?.role === 'marketer');
  isSupervisor = computed(() => this.userSignal()?.role === 'supervisor');

  /**
   * Login with email and password.
   * Backend sets HTTP-only cookies automatically.
   */
  login(credentials: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http
      .post<ApiResponse<LoginResponse>>('/api/v1/auth/login/', credentials, {
        withCredentials: true, // Enable cookies
      })
      .pipe(
        tap((response) => {
          if (response.status === 'success') {
            // Cookies are set by backend automatically
            // Only store user data in memory
            this.setUser(response.data.user);
          }
        })
      );
  }

  /**
   * Register a new user.
   * Backend sets HTTP-only cookies automatically.
   */
  register(data: RegisterRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http
      .post<ApiResponse<LoginResponse>>('/api/v1/auth/register/', data, {
        withCredentials: true, // Enable cookies
      })
      .pipe(
        tap((response) => {
          if (response.status === 'success') {
            // Cookies are set by backend automatically
            // Only store user data in memory
            this.setUser(response.data.user);
          }
        })
      );
  }

  /**
   * Logout user.
   * Backend clears HTTP-only cookies.
   */
  logout(): Observable<void> {
    return this.http
      .post<void>('/api/v1/auth/logout/', {}, { withCredentials: true })
      .pipe(
        tap(() => {
          // Clear memory state
          this.userSignal.set(null);
          this.isAuthenticatedSignal.set(false);
          this.router.navigate(['/auth/login']);
        }),
        catchError(() => {
          // Even if request fails, clear local state
          this.userSignal.set(null);
          this.isAuthenticatedSignal.set(false);
          this.router.navigate(['/auth/login']);
          return of(undefined);
        })
      );
  }

  /**
   * Refresh access token using refresh token from HTTP-only cookie.
   * Backend automatically reads refresh_token cookie and sets new cookies.
   */
  refreshToken(): Observable<ApiResponse<{ message: string }>> {
    return this.http
      .post<ApiResponse<{ message: string }>>(
        '/api/v1/auth/refresh/',
        {},
        { withCredentials: true }
      )
      .pipe(
        catchError(() => {
          // If refresh fails, logout
          this.userSignal.set(null);
          this.isAuthenticatedSignal.set(false);
          this.router.navigate(['/auth/login']);
          return of({ status: 'error' as const, data: { message: '' } });
        })
      );
  }

  /**
   * Get current user profile.
   * Used on app initialization and after page refresh to restore user state.
   * The backend will authenticate using the HTTP-only access_token cookie.
   */
  getCurrentUser(): Observable<ApiResponse<User>> {
    return this.http
      .get<ApiResponse<User>>('/api/v1/auth/me/', { withCredentials: true })
      .pipe(
        tap((response) => {
          if (response.status === 'success') {
            this.setUser(response.data);
          }
        }),
        catchError(() => {
          // If getting user fails, user is not authenticated
          this.userSignal.set(null);
          this.isAuthenticatedSignal.set(false);
          return of({ status: 'error' as const, data: {} as User });
        })
      );
  }

  /**
   * Set user in memory-only state.
   * NO localStorage - user data is lost on page refresh,
   * but will be restored by auth guard calling getCurrentUser().
   */
  private setUser(user: User): void {
    this.userSignal.set(user);
    this.isAuthenticatedSignal.set(true);
  }
}
