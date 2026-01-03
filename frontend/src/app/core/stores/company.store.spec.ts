import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { CompanyStore } from './company.store';
import { CompanyService } from '../../data/services/company.service';
import { Company } from '../models';

describe('CompanyStore', () => {
  let store: InstanceType<typeof CompanyStore>;
  let companyServiceSpy: jest.Mocked<CompanyService>;

  const mockCompany1: Company = {
    id: 'c1',
    organizationId: 'org-1',
    name: 'Company One',
    slug: 'company-one',
    status: 'active',
    industry: 'Technology',
    website: 'https://company1.com',
    personaCount: 3,
    pendingApprovals: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockCompany2: Company = {
    id: 'c2',
    organizationId: 'org-1',
    name: 'Company Two',
    slug: 'company-two',
    status: 'active',
    industry: 'Finance',
    website: 'https://company2.com',
    personaCount: 2,
    pendingApprovals: 0,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  };

  const mockDraftCompany: Company = {
    ...mockCompany1,
    id: 'c3',
    status: 'draft',
    pendingApprovals: 0,
  };

  beforeEach(() => {
    localStorage.clear();

    companyServiceSpy = {
      getCompanies: jest.fn(),
      getCompany: jest.fn(),
      createCompany: jest.fn(),
      updateCompany: jest.fn(),
      deleteCompany: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CompanyStore,
        { provide: CompanyService, useValue: companyServiceSpy },
      ],
    });

    store = TestBed.inject(CompanyStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have empty companies list', () => {
      expect(store.companies()).toEqual([]);
    });

    it('should have null currentCompanyId', () => {
      expect(store.currentCompanyId()).toBeNull();
    });

    it('should not be loading', () => {
      expect(store.loading()).toBe(false);
    });

    it('should have no error', () => {
      expect(store.error()).toBeNull();
    });
  });

  describe('loadCompanies', () => {
    it('should load companies and set first as current', async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1, mockCompany2]);

      await store.loadCompanies();

      expect(store.companies()).toEqual([mockCompany1, mockCompany2]);
      expect(store.currentCompanyId()).toBe('c1');
      expect(store.loading()).toBe(false);
    });

    it('should restore saved currentCompanyId from localStorage', async () => {
      localStorage.setItem('currentCompanyId', 'c2');
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1, mockCompany2]);

      await store.loadCompanies();

      expect(store.currentCompanyId()).toBe('c2');
    });

    it('should fallback to first company if saved company not found', async () => {
      localStorage.setItem('currentCompanyId', 'non-existent');
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1, mockCompany2]);

      await store.loadCompanies();

      expect(store.currentCompanyId()).toBe('c1');
    });

    it('should set error on failure', async () => {
      companyServiceSpy.getCompanies.mockRejectedValue(new Error('Network error'));

      await store.loadCompanies();

      expect(store.error()).toBe('Failed to load companies');
      expect(store.loading()).toBe(false);
    });
  });

  describe('setCurrentCompany', () => {
    beforeEach(async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1, mockCompany2]);
      await store.loadCompanies();
    });

    it('should set current company', () => {
      store.setCurrentCompany(mockCompany2);

      expect(store.currentCompanyId()).toBe('c2');
      expect(localStorage.getItem('currentCompanyId')).toBe('c2');
    });
  });

  describe('setCurrentCompanyById', () => {
    beforeEach(async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1, mockCompany2]);
      await store.loadCompanies();
    });

    it('should set current company by ID if exists', () => {
      store.setCurrentCompanyById('c2');

      expect(store.currentCompanyId()).toBe('c2');
    });

    it('should not change if company not found', () => {
      store.setCurrentCompanyById('non-existent');

      expect(store.currentCompanyId()).toBe('c1');
    });
  });

  describe('createCompany', () => {
    const createData = {
      name: 'New Company',
      website: 'https://new.com',
    };

    const newCompany: Company = {
      ...mockCompany1,
      id: 'c-new',
      name: 'New Company',
    };

    beforeEach(async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1]);
      await store.loadCompanies();
    });

    it('should create company and add to list', async () => {
      companyServiceSpy.createCompany.mockResolvedValue(newCompany);

      const result = await store.createCompany(createData);

      expect(result).toEqual(newCompany);
      expect(store.companies()).toContain(newCompany);
      expect(store.currentCompanyId()).toBe('c-new');
    });

    it('should set error on creation failure', async () => {
      companyServiceSpy.createCompany.mockRejectedValue(new Error('Limit exceeded'));

      await expect(store.createCompany(createData)).rejects.toThrow();

      expect(store.error()).toBe('Failed to create company');
    });
  });

  describe('updateCompany', () => {
    beforeEach(async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1, mockCompany2]);
      await store.loadCompanies();
    });

    it('should update company in list', async () => {
      const updatedCompany = { ...mockCompany1, name: 'Updated Name' };
      companyServiceSpy.updateCompany.mockReturnValue(
        of({ status: 'success', data: updatedCompany })
      );

      await store.updateCompany('c1', { name: 'Updated Name' });

      const company = store.companies().find((c) => c.id === 'c1');
      expect(company?.name).toBe('Updated Name');
    });

    it('should set error on update failure', async () => {
      companyServiceSpy.updateCompany.mockReturnValue(
        throwError(() => new Error('Update failed'))
      );

      await expect(store.updateCompany('c1', { name: 'New Name' })).rejects.toThrow();

      expect(store.error()).toBe('Nepodarilo se aktualizovat firmu');
    });
  });

  describe('deleteCompany', () => {
    beforeEach(async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1, mockCompany2]);
      await store.loadCompanies();
    });

    it('should remove company from list', async () => {
      companyServiceSpy.deleteCompany.mockReturnValue(of(undefined));

      await store.deleteCompany('c1');

      expect(store.companies()).not.toContainEqual(mockCompany1);
      expect(store.companies()).toHaveLength(1);
    });

    it('should switch current company if deleted', async () => {
      companyServiceSpy.deleteCompany.mockReturnValue(of(undefined));
      store.setCurrentCompanyById('c1');

      await store.deleteCompany('c1');

      expect(store.currentCompanyId()).toBe('c2');
    });

    it('should set error on deletion failure', async () => {
      companyServiceSpy.deleteCompany.mockReturnValue(
        throwError(() => new Error('Delete failed'))
      );

      await expect(store.deleteCompany('c1')).rejects.toThrow();

      expect(store.error()).toBe('Nepodarilo se smazat firmu');
    });
  });

  describe('computed properties', () => {
    beforeEach(async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([
        mockCompany1,
        mockCompany2,
        mockDraftCompany,
      ]);
      await store.loadCompanies();
    });

    it('should compute currentCompany', () => {
      expect(store.currentCompany()).toEqual(mockCompany1);
    });

    it('should compute activeCompanies', () => {
      const active = store.activeCompanies();
      expect(active).toHaveLength(2);
      expect(active.every((c) => c.status === 'active')).toBe(true);
    });

    it('should compute hasCompanies', () => {
      expect(store.hasCompanies()).toBe(true);
    });

    it('should compute companiesCount', () => {
      expect(store.companiesCount()).toBe(3);
    });

    it('should compute pendingApprovalsTotal', () => {
      expect(store.pendingApprovalsTotal()).toBe(2);
    });

    it('should compute canAddCompany (less than 3)', () => {
      expect(store.canAddCompany()).toBe(false); // Already has 3
    });
  });

  describe('reset', () => {
    it('should reset to initial state', async () => {
      companyServiceSpy.getCompanies.mockResolvedValue([mockCompany1]);
      await store.loadCompanies();

      store.reset();

      expect(store.companies()).toEqual([]);
      expect(store.currentCompanyId()).toBeNull();
      expect(localStorage.getItem('currentCompanyId')).toBeNull();
    });
  });

  describe('clearError', () => {
    it('should clear error', async () => {
      companyServiceSpy.getCompanies.mockRejectedValue(new Error('Error'));
      await store.loadCompanies();

      expect(store.error()).toBeTruthy();

      store.clearError();

      expect(store.error()).toBeNull();
    });
  });
});
