import { computed, inject } from '@angular/core';
import {
  signalStore,
  withState,
  withComputed,
  withMethods,
  patchState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { User, LoginRequest, RegisterRequest, Organization } from '../models';

interface AuthState {
  user: User | null;
  organization: Organization | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
}

const initialState: AuthState = {
  user: null,
  organization: null,
  loading: false,
  error: null,
  initialized: false,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((state) => ({
    isAuthenticated: computed(() => !!state.user()),
    isAdmin: computed(() => state.user()?.role === 'admin'),
    isManager: computed(() => state.user()?.role === 'manager'),
    isMarketer: computed(() => state.user()?.role === 'marketer'),
    isSupervisor: computed(() => state.user()?.role === 'supervisor'),
    userRole: computed(() => state.user()?.role),
    userName: computed(() => {
      const user = state.user();
      return user ? `${user.firstName} ${user.lastName}` : '';
    }),
    subscriptionPlan: computed(() => state.organization()?.subscriptionPlan),
    subscriptionStatus: computed(() => state.organization()?.subscriptionStatus),
    maxCompanies: computed(() => state.organization()?.maxCompanies ?? 1),
  })),
  withMethods((store, authService = inject(AuthService)) => ({
    async login(credentials: LoginRequest) {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(authService.login(credentials));
        if (response?.status === 'success') {
          patchState(store, {
            user: response.data.user,
            loading: false,
            initialized: true,
          });
          return response.data;
        }
        throw new Error('Login failed');
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Prihlaseni selhalo';
        patchState(store, {
          loading: false,
          error: message,
        });
        throw error;
      }
    },

    async register(data: RegisterRequest) {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(authService.register(data));
        if (response?.status === 'success') {
          patchState(store, {
            user: response.data.user,
            loading: false,
            initialized: true,
          });
          return response.data;
        }
        throw new Error('Registration failed');
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Registrace selhala';
        patchState(store, {
          loading: false,
          error: message,
        });
        throw error;
      }
    },

    async loadCurrentUser() {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(authService.getCurrentUser());
        if (response?.status === 'success') {
          patchState(store, {
            user: response.data,
            loading: false,
            initialized: true,
          });
        }
      } catch {
        patchState(store, {
          loading: false,
          initialized: true,
        });
      }
    },

    logout() {
      authService.logout();
      patchState(store, {
        ...initialState,
        initialized: true,
      });
    },

    setOrganization(organization: Organization) {
      patchState(store, { organization });
    },

    clearError() {
      patchState(store, { error: null });
    },

    reset() {
      patchState(store, initialState);
    },
  }))
);
