import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BillingService } from './billing.service';
import {
  Subscription,
  UsageStats,
  Invoice,
  PaymentMethod,
} from '../../core/models';

describe('BillingService', () => {
  let service: BillingService;
  let httpMock: HttpTestingController;

  const mockSubscription: Subscription = {
    id: 'sub-1',
    organizationId: 'org-1',
    plan: 'pro',
    status: 'active',
    currentPeriodStart: '2024-01-01T00:00:00Z',
    currentPeriodEnd: '2024-02-01T00:00:00Z',
    cancelAtPeriodEnd: false,
  };

  const mockUsageStats: UsageStats = {
    companiesUsed: 2,
    companiesLimit: 3,
    postsThisMonth: 45,
    postsLimit: 50,
    personasTotal: 8,
    personasLimit: 12,
  };

  const mockInvoice: Invoice = {
    id: 'inv-1',
    number: 'INV-2024-001',
    amount: 2490,
    currency: 'CZK',
    status: 'paid',
    paidAt: '2024-01-01T00:00:00Z',
    pdfUrl: 'https://stripe.com/invoices/inv-1.pdf',
    createdAt: '2024-01-01T00:00:00Z',
  };

  const mockPaymentMethod: PaymentMethod = {
    id: 'pm-1',
    type: 'card',
    card: {
      brand: 'visa',
      last4: '4242',
      expMonth: 12,
      expYear: 2025,
    },
    isDefault: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BillingService],
    });

    service = TestBed.inject(BillingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSubscription', () => {
    it('should return current subscription', fakeAsync(() => {
      service.getSubscription().subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual(mockSubscription);
      });

      const req = httpMock.expectOne('/api/v1/billing/subscription/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: mockSubscription });

      tick();
    }));
  });

  describe('getUsageStats', () => {
    it('should return usage statistics', fakeAsync(() => {
      service.getUsageStats().subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.companiesUsed).toBe(2);
        expect(response.data.postsLimit).toBe(50);
      });

      const req = httpMock.expectOne('/api/v1/billing/usage/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: mockUsageStats });

      tick();
    }));
  });

  describe('getInvoices', () => {
    it('should return list of invoices', fakeAsync(() => {
      service.getInvoices().subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual([mockInvoice]);
      });

      const req = httpMock.expectOne('/api/v1/billing/invoices/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: [mockInvoice] });

      tick();
    }));
  });

  describe('getPaymentMethods', () => {
    it('should return list of payment methods', fakeAsync(() => {
      service.getPaymentMethods().subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual([mockPaymentMethod]);
      });

      const req = httpMock.expectOne('/api/v1/billing/payment-methods/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: [mockPaymentMethod] });

      tick();
    }));
  });

  describe('createCheckoutSession', () => {
    it('should create checkout session for subscription', fakeAsync(() => {
      const requestData = {
        plan: 'pro' as const,
        successUrl: 'https://app.posthub.work/billing/success',
        cancelUrl: 'https://app.posthub.work/billing/cancel',
      };

      service.createCheckoutSession(requestData).subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.sessionId).toBe('cs_test_123');
        expect(response.data.url).toContain('stripe.com');
      });

      const req = httpMock.expectOne('/api/v1/billing/create-checkout/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(requestData);
      req.flush({
        status: 'success',
        data: {
          sessionId: 'cs_test_123',
          url: 'https://checkout.stripe.com/c/pay/cs_test_123',
        },
      });

      tick();
    }));
  });

  describe('createPortalSession', () => {
    it('should create billing portal session', fakeAsync(() => {
      service.createPortalSession().subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.url).toContain('billing.stripe.com');
      });

      const req = httpMock.expectOne('/api/v1/billing/portal/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});
      req.flush({
        status: 'success',
        data: { url: 'https://billing.stripe.com/p/session/test' },
      });

      tick();
    }));
  });

  describe('cancelSubscription', () => {
    it('should cancel subscription at period end', fakeAsync(() => {
      service.cancelSubscription().subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.cancelAtPeriodEnd).toBe(true);
      });

      const req = httpMock.expectOne('/api/v1/billing/subscription/cancel/');
      expect(req.request.method).toBe('POST');
      req.flush({
        status: 'success',
        data: { ...mockSubscription, cancelAtPeriodEnd: true },
      });

      tick();
    }));
  });

  describe('resumeSubscription', () => {
    it('should resume cancelled subscription', fakeAsync(() => {
      service.resumeSubscription().subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.cancelAtPeriodEnd).toBe(false);
      });

      const req = httpMock.expectOne('/api/v1/billing/subscription/resume/');
      expect(req.request.method).toBe('POST');
      req.flush({
        status: 'success',
        data: { ...mockSubscription, cancelAtPeriodEnd: false },
      });

      tick();
    }));
  });

  describe('upgradePlan', () => {
    it('should initiate plan upgrade', fakeAsync(() => {
      service.upgradePlan('ultimate').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.sessionId).toBeTruthy();
      });

      const req = httpMock.expectOne('/api/v1/billing/upgrade/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ plan: 'ultimate' });
      req.flush({
        status: 'success',
        data: {
          sessionId: 'cs_upgrade_123',
          url: 'https://checkout.stripe.com/c/pay/cs_upgrade_123',
        },
      });

      tick();
    }));
  });

  describe('purchaseAddon', () => {
    it('should purchase extra company addon', fakeAsync(() => {
      service.purchaseAddon('extra_company').subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/billing/addon/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ addonType: 'extra_company' });
      req.flush({
        status: 'success',
        data: {
          sessionId: 'cs_addon_123',
          url: 'https://checkout.stripe.com/c/pay/cs_addon_123',
        },
      });

      tick();
    }));

    it('should purchase extra personas addon', fakeAsync(() => {
      service.purchaseAddon('extra_personas').subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/billing/addon/');
      expect(req.request.body).toEqual({ addonType: 'extra_personas' });
      req.flush({
        status: 'success',
        data: { sessionId: 'cs_addon_456', url: '' },
      });

      tick();
    }));

    it('should purchase priority queue addon', fakeAsync(() => {
      service.purchaseAddon('priority_queue').subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/billing/addon/');
      expect(req.request.body).toEqual({ addonType: 'priority_queue' });
      req.flush({
        status: 'success',
        data: { sessionId: 'cs_addon_789', url: '' },
      });

      tick();
    }));
  });
});
