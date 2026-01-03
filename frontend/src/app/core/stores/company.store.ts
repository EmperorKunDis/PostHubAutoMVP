import { computed, inject } from '@angular/core';
import {
  signalStore,
  withState,
  withComputed,
  withMethods,
  patchState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { CompanyService } from '../../data/services/company.service';
import { Company, CreateCompanyDto, UpdateCompanyDto } from '../models';

interface CompanyState {
  companies: Company[];
  currentCompanyId: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: CompanyState = {
  companies: [],
  currentCompanyId: null,
  loading: false,
  error: null,
};

const CURRENT_COMPANY_KEY = 'currentCompanyId';

export const CompanyStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((state) => ({
    currentCompany: computed(() =>
      state.companies().find((c) => c.id === state.currentCompanyId()) ?? null
    ),
    activeCompanies: computed(() =>
      state.companies().filter((c) => c.status === 'active')
    ),
    canAddCompany: computed(() => {
      // This should check against organization limits from subscription
      // For now, assume max 3 companies
      return state.companies().length < 3;
    }),
    hasCompanies: computed(() => state.companies().length > 0),
    companiesCount: computed(() => state.companies().length),
    pendingApprovalsTotal: computed(() =>
      state.companies().reduce((sum, c) => sum + c.pendingApprovals, 0)
    ),
  })),
  withMethods((store, companyService = inject(CompanyService)) => ({
    async loadCompanies() {
      patchState(store, { loading: true, error: null });
      try {
        const companies = await companyService.getCompanies();
        const savedCompanyId = localStorage.getItem(CURRENT_COMPANY_KEY);
        const currentCompanyId =
          savedCompanyId && companies.find((c) => c.id === savedCompanyId)
            ? savedCompanyId
            : companies[0]?.id || null;

        patchState(store, {
          companies,
          loading: false,
          currentCompanyId,
        });
      } catch (error) {
        patchState(store, {
          loading: false,
          error: 'Failed to load companies',
        });
      }
    },

    setCurrentCompany(company: Company) {
      patchState(store, { currentCompanyId: company.id });
      localStorage.setItem(CURRENT_COMPANY_KEY, company.id);
    },

    setCurrentCompanyById(companyId: string) {
      const company = store.companies().find((c) => c.id === companyId);
      if (company) {
        patchState(store, { currentCompanyId: companyId });
        localStorage.setItem(CURRENT_COMPANY_KEY, companyId);
      }
    },

    async createCompany(data: CreateCompanyDto) {
      patchState(store, { loading: true, error: null });
      try {
        const company = await companyService.createCompany(data);
        patchState(store, {
          companies: [...store.companies(), company],
          currentCompanyId: company.id,
          loading: false,
        });
        localStorage.setItem(CURRENT_COMPANY_KEY, company.id);
        return company;
      } catch (error) {
        patchState(store, {
          loading: false,
          error: 'Failed to create company',
        });
        throw error;
      }
    },

    async updateCompany(id: string, data: UpdateCompanyDto) {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(companyService.updateCompany(id, data));
        if (response?.status === 'success') {
          const updatedCompanies = store.companies().map((c) =>
            c.id === id ? response.data : c
          );
          patchState(store, {
            companies: updatedCompanies,
            loading: false,
          });
          return response.data;
        }
        throw new Error('Update failed');
      } catch (error) {
        patchState(store, {
          loading: false,
          error: 'Nepodarilo se aktualizovat firmu',
        });
        throw error;
      }
    },

    async deleteCompany(id: string) {
      patchState(store, { loading: true, error: null });
      try {
        await firstValueFrom(companyService.deleteCompany(id));
        const remainingCompanies = store.companies().filter((c) => c.id !== id);
        const currentId = store.currentCompanyId();

        patchState(store, {
          companies: remainingCompanies,
          currentCompanyId:
            currentId === id
              ? remainingCompanies[0]?.id || null
              : currentId,
          loading: false,
        });

        if (currentId === id && remainingCompanies[0]) {
          localStorage.setItem(CURRENT_COMPANY_KEY, remainingCompanies[0].id);
        }
      } catch (error) {
        patchState(store, {
          loading: false,
          error: 'Nepodarilo se smazat firmu',
        });
        throw error;
      }
    },

    clearError() {
      patchState(store, { error: null });
    },

    reset() {
      localStorage.removeItem(CURRENT_COMPANY_KEY);
      patchState(store, initialState);
    },
  }))
);
