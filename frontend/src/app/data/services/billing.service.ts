import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Subscription,
  UsageStats,
  Invoice,
  PaymentMethod,
  CheckoutSessionRequest,
  CheckoutSessionResponse,
  ApiResponse,
  SubscriptionPlan,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private http = inject(HttpClient);
  private baseUrl = '/api/v1/billing';

  getSubscription(): Observable<ApiResponse<Subscription>> {
    return this.http.get<ApiResponse<Subscription>>(`${this.baseUrl}/subscription/`, {
      withCredentials: true,
    });
  }

  getUsageStats(): Observable<ApiResponse<UsageStats>> {
    return this.http.get<ApiResponse<UsageStats>>(`${this.baseUrl}/usage/`, {
      withCredentials: true,
    });
  }

  getInvoices(): Observable<ApiResponse<Invoice[]>> {
    return this.http.get<ApiResponse<Invoice[]>>(`${this.baseUrl}/invoices/`, {
      withCredentials: true,
    });
  }

  getPaymentMethods(): Observable<ApiResponse<PaymentMethod[]>> {
    return this.http.get<ApiResponse<PaymentMethod[]>>(`${this.baseUrl}/payment-methods/`, {
      withCredentials: true,
    });
  }

  createCheckoutSession(
    data: CheckoutSessionRequest
  ): Observable<ApiResponse<CheckoutSessionResponse>> {
    return this.http.post<ApiResponse<CheckoutSessionResponse>>(
      `${this.baseUrl}/create-checkout/`,
      data,
      { withCredentials: true }
    );
  }

  createPortalSession(): Observable<ApiResponse<{ url: string }>> {
    return this.http.post<ApiResponse<{ url: string }>>(
      `${this.baseUrl}/portal/`,
      {},
      { withCredentials: true }
    );
  }

  cancelSubscription(): Observable<ApiResponse<Subscription>> {
    return this.http.post<ApiResponse<Subscription>>(
      `${this.baseUrl}/subscription/cancel/`,
      {},
      { withCredentials: true }
    );
  }

  resumeSubscription(): Observable<ApiResponse<Subscription>> {
    return this.http.post<ApiResponse<Subscription>>(
      `${this.baseUrl}/subscription/resume/`,
      {},
      { withCredentials: true }
    );
  }

  upgradePlan(plan: SubscriptionPlan): Observable<ApiResponse<CheckoutSessionResponse>> {
    return this.http.post<ApiResponse<CheckoutSessionResponse>>(
      `${this.baseUrl}/upgrade/`,
      { plan },
      { withCredentials: true }
    );
  }

  purchaseAddon(addonType: 'extra_company' | 'extra_personas' | 'priority_queue'): Observable<ApiResponse<CheckoutSessionResponse>> {
    return this.http.post<ApiResponse<CheckoutSessionResponse>>(
      `${this.baseUrl}/addon/`,
      { addonType },
      { withCredentials: true }
    );
  }
}
