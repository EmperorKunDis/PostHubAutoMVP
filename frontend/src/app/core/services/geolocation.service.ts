import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, tap, map } from 'rxjs';

interface GeolocationResponse {
  country_name: string;
  country_code: string;
  city: string;
  region: string;
}

interface CachedGeolocation {
  data: GeolocationResponse;
  timestamp: number;
}

/**
 * Service for detecting user's geographic location via IP geolocation.
 * Uses ipapi.co free tier with 7-day localStorage caching.
 */
@Injectable({ providedIn: 'root' })
export class GeolocationService {
  private http = inject(HttpClient);
  private readonly GEO_API = 'https://ipapi.co/json/';
  private readonly CACHE_KEY = 'posthub_geolocation';
  private readonly CACHE_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

  /**
   * Get user's location from cache or API
   */
  getUserLocation(): Observable<GeolocationResponse | null> {
    // Check cache first
    const cached = this.getCachedLocation();
    if (cached) {
      return of(cached);
    }

    // Fetch from API
    return this.http.get<GeolocationResponse>(this.GEO_API).pipe(
      tap((data) => this.cacheLocation(data)),
      catchError((error) => {
        console.warn('Geolocation API failed:', error);
        return of(null);
      })
    );
  }

  /**
   * Get country name as scope string for company search
   */
  getCountryScope(): Observable<string> {
    return this.getUserLocation().pipe(
      map((location) => location?.country_name || '')
    );
  }

  /**
   * Get cached location if valid
   */
  private getCachedLocation(): GeolocationResponse | null {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (!cached) return null;

      const parsed: CachedGeolocation = JSON.parse(cached);
      const now = Date.now();

      // Check if cache is expired
      if (now - parsed.timestamp > this.CACHE_DURATION_MS) {
        localStorage.removeItem(this.CACHE_KEY);
        return null;
      }

      return parsed.data;
    } catch {
      return null;
    }
  }

  /**
   * Cache location data in localStorage
   */
  private cacheLocation(data: GeolocationResponse): void {
    try {
      const cached: CachedGeolocation = {
        data,
        timestamp: Date.now(),
      };
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(cached));
    } catch (error) {
      console.warn('Failed to cache geolocation:', error);
    }
  }

  /**
   * Clear cached geolocation data
   */
  clearCache(): void {
    localStorage.removeItem(this.CACHE_KEY);
  }
}
