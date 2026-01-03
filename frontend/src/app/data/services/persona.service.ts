import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  Persona,
  GeneratePersonasRequest,
  SelectPersonasRequest,
  ApiResponse,
  PaginatedResponse,
  JobStatus,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class PersonaService {
  private http = inject(HttpClient);
  private baseUrl = '/api/v1/personas';

  getPersonas(companyId: string): Promise<Persona[]> {
    return firstValueFrom(
      this.http
        .get<ApiResponse<PaginatedResponse<Persona>>>(
          `${this.baseUrl}/?companyId=${companyId}`,
          { withCredentials: true }
        )
        .pipe(map((response) => response.data.items))
    );
  }

  getPersona(id: string): Observable<ApiResponse<Persona>> {
    return this.http.get<ApiResponse<Persona>>(`${this.baseUrl}/${id}/`, {
      withCredentials: true,
    });
  }

  generatePersonas(
    data: GeneratePersonasRequest
  ): Observable<ApiResponse<JobStatus>> {
    return this.http.post<ApiResponse<JobStatus>>(
      `${this.baseUrl}/generate/`,
      data,
      { withCredentials: true }
    );
  }

  getGenerationStatus(jobId: string): Observable<ApiResponse<JobStatus>> {
    return this.http.get<ApiResponse<JobStatus>>(
      `${this.baseUrl}/generate/${jobId}/status/`,
      { withCredentials: true }
    );
  }

  selectPersonas(
    data: SelectPersonasRequest
  ): Observable<ApiResponse<Persona[]>> {
    return this.http.post<ApiResponse<Persona[]>>(
      `${this.baseUrl}/select/`,
      data,
      { withCredentials: true }
    );
  }

  updatePersona(
    id: string,
    data: Partial<Persona>
  ): Observable<ApiResponse<Persona>> {
    return this.http.patch<ApiResponse<Persona>>(`${this.baseUrl}/${id}/`, data, {
      withCredentials: true,
    });
  }

  togglePersonaActive(
    id: string,
    isActive: boolean
  ): Observable<ApiResponse<Persona>> {
    return this.http.patch<ApiResponse<Persona>>(`${this.baseUrl}/${id}/`, {
      isActive,
    }, { withCredentials: true });
  }
}
