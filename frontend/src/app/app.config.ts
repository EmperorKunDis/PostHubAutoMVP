import { ApplicationConfig, APP_INITIALIZER } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { apiInterceptor } from './core/interceptors/api.interceptor';
import { AuthStore } from './core/stores/auth.store';

/**
 * Initializes authentication state on application startup.
 * CRITICAL: Must return Promise that resolves only after user load completes.
 */
function initializeAuth(authStore: InstanceType<typeof AuthStore>) {
  return async () => {
    try {
      await authStore.loadCurrentUser();
      console.log('[AUTH] Initialization complete');
    } catch (error) {
      // Ignore errors - user just isn't authenticated
      console.debug('[AUTH] No authenticated user');
    }
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions()
    ),
    provideHttpClient(
      withInterceptors([authInterceptor, apiInterceptor])
    ),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuth,
      deps: [AuthStore],
      multi: true,
    },
  ],
};
