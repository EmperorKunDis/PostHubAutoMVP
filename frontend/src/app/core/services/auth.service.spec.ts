import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { User, LoginResponse, ApiResponse } from '../models';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jest.Mocked<Router>;

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    role: 'supervisor',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockLoginResponse: ApiResponse<LoginResponse> = {
    status: 'success',
    data: {
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
      user: mockUser,
    },
  };

  beforeEach(() => {
    routerSpy = {
      navigate: jest.fn(),
    } as unknown as jest.Mocked<Router>;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: Router, useValue: routerSpy },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should set user on successful login (cookies handled by backend)', fakeAsync(() => {
      service.login({ email: 'test@example.com', password: 'password123' }).subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/auth/login/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'test@example.com', password: 'password123' });
      expect(req.request.withCredentials).toBe(true);
      req.flush(mockLoginResponse);

      tick();

      // Tokens are stored in HTTP-only cookies by backend, not in localStorage
      // Only verify that user state is set correctly
      expect(service.isAuthenticated()).toBe(true);
      expect(service.user()?.email).toBe('test@example.com');
    }));
  });

  describe('register', () => {
    it('should set user on successful registration (cookies handled by backend)', fakeAsync(() => {
      const registerData = {
        email: 'new@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
        organizationName: 'Test Org',
      };

      service.register(registerData).subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/auth/register/');
      expect(req.request.method).toBe('POST');
      expect(req.request.withCredentials).toBe(true);
      req.flush(mockLoginResponse);

      tick();

      expect(service.isAuthenticated()).toBe(true);
    }));
  });

  describe('logout', () => {
    it('should clear user state and navigate to login', fakeAsync(() => {
      // First login to set user state
      service.login({ email: 'test@example.com', password: 'password' }).subscribe();
      const loginReq = httpMock.expectOne('/api/v1/auth/login/');
      loginReq.flush(mockLoginResponse);
      tick();

      expect(service.isAuthenticated()).toBe(true);

      // Now logout
      service.logout().subscribe();
      const logoutReq = httpMock.expectOne('/api/v1/auth/logout/');
      expect(logoutReq.request.method).toBe('POST');
      expect(logoutReq.request.withCredentials).toBe(true);
      logoutReq.flush(null);
      tick();

      // Backend clears HTTP-only cookies, service clears memory state
      expect(service.isAuthenticated()).toBe(false);
      expect(service.user()).toBeNull();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
    }));
  });

  describe('refreshToken', () => {
    it('should call refresh endpoint with credentials', fakeAsync(() => {
      service.refreshToken().subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/auth/refresh/');
      expect(req.request.method).toBe('POST');
      expect(req.request.withCredentials).toBe(true);
      // Backend reads refresh_token from cookie, no body needed
      expect(req.request.body).toEqual({});
      req.flush({
        status: 'success',
        data: { message: 'Token refreshed' },
      });

      tick();
    }));

    it('should clear user state on refresh failure', fakeAsync(() => {
      // First login
      service.login({ email: 'test@example.com', password: 'password' }).subscribe();
      const loginReq = httpMock.expectOne('/api/v1/auth/login/');
      loginReq.flush(mockLoginResponse);
      tick();

      expect(service.isAuthenticated()).toBe(true);

      // Now try refresh which fails
      service.refreshToken().subscribe();
      const req = httpMock.expectOne('/api/v1/auth/refresh/');
      req.error(new ErrorEvent('Network error'));
      tick();

      expect(service.isAuthenticated()).toBe(false);
    }));
  });

  describe('getCurrentUser', () => {
    it('should fetch and set current user', fakeAsync(() => {
      service.getCurrentUser().subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/auth/me/');
      expect(req.request.method).toBe('GET');
      expect(req.request.withCredentials).toBe(true);
      req.flush({
        status: 'success',
        data: mockUser,
      });

      tick();

      expect(service.user()?.email).toBe('test@example.com');
      expect(service.isAuthenticated()).toBe(true);
    }));
  });

  describe('role checks', () => {
    beforeEach(fakeAsync(() => {
      service.login({ email: 'test@example.com', password: 'password' }).subscribe();
      const req = httpMock.expectOne('/api/v1/auth/login/');
      req.flush(mockLoginResponse);
      tick();
    }));

    it('should correctly identify supervisor role', () => {
      expect(service.isSupervisor()).toBe(true);
      expect(service.isAdmin()).toBe(false);
      expect(service.isManager()).toBe(false);
      expect(service.isMarketer()).toBe(false);
    });
  });

  // Note: No getAccessToken() test - tokens are stored in HTTP-only cookies
  // and cannot be accessed from JavaScript (XSS protection)
});
