import { Routes } from '@angular/router';

export const COMPANIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./company-list/company-list.component').then(
        (m) => m.CompanyListComponent
      ),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./company-detail/company-detail.component').then(
        (m) => m.CompanyDetailComponent
      ),
    data: { mode: 'create' },
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./company-detail/company-detail.component').then(
        (m) => m.CompanyDetailComponent
      ),
  },
  {
    path: ':id/dna',
    loadComponent: () =>
      import('./company-dna-editor/company-dna-editor.component').then(
        (m) => m.CompanyDnaEditorComponent
      ),
  },
];
