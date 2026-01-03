import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  Company,
  CreateCompanyDto,
  UpdateCompanyDto,
  CompanyDNA,
  CompanySearchResult,
  ApiResponse,
  PaginatedResponse,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private http = inject(HttpClient);
  private baseUrl = '/api/v1/companies';

  getCompanies(): Promise<Company[]> {
    return firstValueFrom(
      this.http
        .get<ApiResponse<PaginatedResponse<Company>>>(`${this.baseUrl}/`, {
          withCredentials: true,
        })
        .pipe(map((response) => response.data.items))
    );
  }

  getCompany(id: string): Observable<ApiResponse<Company>> {
    return this.http.get<ApiResponse<Company>>(`${this.baseUrl}/${id}/`, {
      withCredentials: true,
    });
  }

  createCompany(data: CreateCompanyDto): Promise<Company> {
    return firstValueFrom(
      this.http
        .post<ApiResponse<Company>>(`${this.baseUrl}/`, data, {
          withCredentials: true,
        })
        .pipe(map((response) => response.data))
    );
  }

  updateCompany(id: string, data: UpdateCompanyDto): Observable<ApiResponse<Company>> {
    return this.http.patch<ApiResponse<Company>>(`${this.baseUrl}/${id}/`, data, {
      withCredentials: true,
    });
  }

  deleteCompany(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/`, {
      withCredentials: true,
    });
  }

  searchCompanies(query: string): Observable<ApiResponse<CompanySearchResult[]>> {
    return this.http.get<ApiResponse<CompanySearchResult[]>>(
      `${this.baseUrl}/search/?q=${encodeURIComponent(query)}`,
      { withCredentials: true }
    );
  }

  scrapeCompanyData(name: string, website?: string): Observable<ApiResponse<Partial<CompanyDNA>>> {
    return this.http.post<ApiResponse<Partial<CompanyDNA>>>(
      `${this.baseUrl}/scrape/`,
      { name, website: website || '' },
      { withCredentials: true }
    );
  }

  getCompanyDNA(companyId: string): Observable<ApiResponse<CompanyDNA>> {
    return this.http.get<ApiResponse<CompanyDNA>>(
      `${this.baseUrl}/${companyId}/dna/`,
      { withCredentials: true }
    );
  }

  updateCompanyDNA(
    companyId: string,
    data: Partial<CompanyDNA>
  ): Observable<ApiResponse<CompanyDNA>> {
    return this.http.patch<ApiResponse<CompanyDNA>>(
      `${this.baseUrl}/${companyId}/dna/`,
      data,
      { withCredentials: true }
    );
  }
}
