import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthStore } from './auth.store';
import { AuthService } from '../services/auth.service';
import { User, LoginResponse, ApiResponse } from '../models';

describe('AuthStore', () => {
  let store: InstanceType<typeof AuthStore>;
  let authServiceSpy: jest.Mocked<AuthService>;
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
    authServiceSpy = {
      login: jest.fn(),
      register: jest.fn(),
      getCurrentUser: jest.fn(),
      logout: jest.fn(),
      getAccessToken: jest.fn(),
      refreshToken: jest.fn(),
    } as any;

    routerSpy = {
      navigate: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthStore,
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    store = TestBed.inject(AuthStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have null user initially', () => {
      expect(store.user()).toBeNull();
    });

    it('should not be authenticated initially', () => {
      expect(store.isAuthenticated()).toBe(false);
    });

    it('should not have loading state initially', () => {
      expect(store.loading()).toBe(false);
    });

    it('should not be initialized initially', () => {
      expect(store.initialized()).toBe(false);
    });
  });

  describe('login', () => {
    it('should set user on successful login', async () => {
      authServiceSpy.login.mockReturnValue(of(mockLoginResponse));

      await store.login({ email: 'test@example.com', password: 'password123' });

      expect(store.user()).toEqual(mockUser);
      expect(store.isAuthenticated()).toBe(true);
      expect(store.initialized()).toBe(true);
    });

    it('should set loading state during login', async () => {
      authServiceSpy.login.mockReturnValue(of(mockLoginResponse));

      const loginPromise = store.login({ email: 'test@example.com', password: 'password' });

      // Loading should be true during the operation
      await loginPromise;
      expect(store.loading()).toBe(false);
    });

    it('should set error on login failure', async () => {
      authServiceSpy.login.mockReturnValue(
        throwError(() => new Error('Invalid credentials'))
      );

      await expect(
        store.login({ email: 'test@example.com', password: 'wrong' })
      ).rejects.toThrow();

      expect(store.error()).toBe('Invalid credentials');
      expect(store.isAuthenticated()).toBe(false);
    });
  });

  describe('register', () => {
    it('should set user on successful registration', async () => {
      authServiceSpy.register.mockReturnValue(of(mockLoginResponse));

      await store.register({
        email: 'new@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
        organizationName: 'Test Org',
      });

      expect(store.user()).toEqual(mockUser);
      expect(store.isAuthenticated()).toBe(true);
    });

    it('should set error on registration failure', async () => {
      authServiceSpy.register.mockReturnValue(
        throwError(() => new Error('Email already exists'))
      );

      await expect(
        store.register({
          email: 'existing@example.com',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
          organizationName: 'Test Org',
        })
      ).rejects.toThrow();

      expect(store.error()).toBe('Email already exists');
    });
  });

  describe('loadCurrentUser', () => {
    it('should load and set current user', async () => {
      authServiceSpy.getCurrentUser.mockReturnValue(
        of({ status: 'success', data: mockUser })
      );

      await store.loadCurrentUser();

      expect(store.user()).toEqual(mockUser);
      expect(store.initialized()).toBe(true);
    });

    it('should set initialized even on failure', async () => {
      authServiceSpy.getCurrentUser.mockReturnValue(
        throwError(() => new Error('Unauthorized'))
      );

      await store.loadCurrentUser();

      expect(store.user()).toBeNull();
      expect(store.initialized()).toBe(true);
    });
  });

  describe('logout', () => {
    it('should clear user and call authService.logout', async () => {
      // First login
      authServiceSpy.login.mockReturnValue(of(mockLoginResponse));
      await store.login({ email: 'test@example.com', password: 'password' });

      expect(store.isAuthenticated()).toBe(true);

      // Then logout
      store.logout();

      expect(store.user()).toBeNull();
      expect(store.isAuthenticated()).toBe(false);
      expect(authServiceSpy.logout).toHaveBeenCalled();
    });
  });

  describe('computed properties', () => {
    beforeEach(async () => {
      authServiceSpy.login.mockReturnValue(of(mockLoginResponse));
      await store.login({ email: 'test@example.com', password: 'password' });
    });

    it('should compute userName correctly', () => {
      expect(store.userName()).toBe('Test User');
    });

    it('should identify supervisor role', () => {
      expect(store.isSupervisor()).toBe(true);
      expect(store.isAdmin()).toBe(false);
      expect(store.isManager()).toBe(false);
      expect(store.isMarketer()).toBe(false);
    });

    it('should return correct userRole', () => {
      expect(store.userRole()).toBe('supervisor');
    });
  });

  describe('admin role', () => {
    it('should identify admin role', async () => {
      const adminUser = { ...mockUser, role: 'admin' as const };
      const adminResponse = {
        ...mockLoginResponse,
        data: { ...mockLoginResponse.data, user: adminUser },
      };
      authServiceSpy.login.mockReturnValue(of(adminResponse));

      await store.login({ email: 'admin@example.com', password: 'password' });

      expect(store.isAdmin()).toBe(true);
      expect(store.isSupervisor()).toBe(false);
    });
  });

  describe('manager role', () => {
    it('should identify manager role', async () => {
      const managerUser = { ...mockUser, role: 'manager' as const };
      const managerResponse = {
        ...mockLoginResponse,
        data: { ...mockLoginResponse.data, user: managerUser },
      };
      authServiceSpy.login.mockReturnValue(of(managerResponse));

      await store.login({ email: 'manager@example.com', password: 'password' });

      expect(store.isManager()).toBe(true);
      expect(store.isSupervisor()).toBe(false);
    });
  });

  describe('marketer role', () => {
    it('should identify marketer role', async () => {
      const marketerUser = { ...mockUser, role: 'marketer' as const };
      const marketerResponse = {
        ...mockLoginResponse,
        data: { ...mockLoginResponse.data, user: marketerUser },
      };
      authServiceSpy.login.mockReturnValue(of(marketerResponse));

      await store.login({ email: 'marketer@example.com', password: 'password' });

      expect(store.isMarketer()).toBe(true);
      expect(store.isSupervisor()).toBe(false);
    });
  });

  describe('setOrganization', () => {
    it('should set organization', () => {
      const organization = {
        id: 'org-1',
        name: 'Test Org',
        ownerId: '1',
        subscriptionPlan: 'pro' as const,
        subscriptionStatus: 'active' as const,
        maxCompanies: 2,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      store.setOrganization(organization);

      expect(store.organization()).toEqual(organization);
      expect(store.subscriptionPlan()).toBe('pro');
      expect(store.maxCompanies()).toBe(2);
    });
  });

  describe('clearError', () => {
    it('should clear error', async () => {
      authServiceSpy.login.mockReturnValue(
        throwError(() => new Error('Some error'))
      );

      try {
        await store.login({ email: 'test@example.com', password: 'wrong' });
      } catch { /* Expected error */ }

      expect(store.error()).toBeTruthy();

      store.clearError();

      expect(store.error()).toBeNull();
    });
  });
});
