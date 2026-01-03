import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { signal } from '@angular/core';
import { CompanySwitcherComponent } from './company-switcher.component';
import { CompanyStore } from '../../../core/stores/company.store';
import { Company } from '../../../core/models';

describe('CompanySwitcherComponent', () => {
  let component: CompanySwitcherComponent;
  let fixture: ComponentFixture<CompanySwitcherComponent>;
  let mockCompanyStore: Partial<InstanceType<typeof CompanyStore>>;
  let routerSpy: jest.Mocked<Router>;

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

  beforeEach(async () => {
    mockCompanyStore = {
      companies: signal([mockCompany1, mockCompany2]),
      currentCompany: signal(mockCompany1),
      canAddCompany: signal(true),
      setCurrentCompany: jest.fn(),
    };

    routerSpy = {
      navigate: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [CompanySwitcherComponent],
      providers: [
        { provide: CompanyStore, useValue: mockCompanyStore },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanySwitcherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display current company name', () => {
    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Company One');
  });

  it('should start with dropdown closed', () => {
    expect(component.isOpen).toBe(false);
  });

  it('should toggle dropdown on button click', () => {
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    expect(component.isOpen).toBe(true);

    button.click();
    fixture.detectChanges();

    expect(component.isOpen).toBe(false);
  });

  it('should display all companies in dropdown', () => {
    // Click button to open dropdown (triggers proper change detection with OnPush)
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Company One');
    expect(element.textContent).toContain('Company Two');
  });

  it('should display industry for companies', () => {
    // Click button to open dropdown (triggers proper change detection with OnPush)
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Technology');
    expect(element.textContent).toContain('Finance');
  });

  it('should display pending approvals badge', () => {
    // Click button to open dropdown (triggers proper change detection with OnPush)
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    const badges = fixture.nativeElement.querySelectorAll('.bg-warning-500');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('should call setCurrentCompany when selecting company', () => {
    component.selectCompany(mockCompany2);

    expect(mockCompanyStore.setCurrentCompany).toHaveBeenCalledWith(mockCompany2);
    expect(component.isOpen).toBe(false);
  });

  it('should close dropdown when selecting company', () => {
    component.isOpen = true;
    component.selectCompany(mockCompany2);

    expect(component.isOpen).toBe(false);
  });

  it('should navigate to add company page', () => {
    component.addCompany();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/app/companies/new']);
    expect(component.isOpen).toBe(false);
  });

  it('should show add company button when can add', () => {
    (mockCompanyStore.canAddCompany as any).set(true);
    // Click button to open dropdown (triggers proper change detection with OnPush)
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Přidat firmu');
  });

  it('should hide add company button when cannot add', () => {
    (mockCompanyStore.canAddCompany as any).set(false);
    // Click button to open dropdown (triggers proper change detection with OnPush)
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button');
    const addButton = Array.from(buttons as NodeListOf<HTMLButtonElement>).find(
      (btn) => btn.textContent?.includes('Přidat firmu')
    );
    expect(addButton).toBeFalsy();
  });

  describe('getInitials', () => {
    it('should return first letters of words', () => {
      expect(component.getInitials('Company One')).toBe('CO');
    });

    it('should handle single word', () => {
      expect(component.getInitials('Company')).toBe('C');
    });

    it('should limit to 2 characters', () => {
      expect(component.getInitials('Company One Two Three')).toBe('CO');
    });

    it('should handle empty string', () => {
      expect(component.getInitials('')).toBe('');
    });

    it('should uppercase result', () => {
      expect(component.getInitials('company one')).toBe('CO');
    });
  });

  it('should show checkmark for current company', () => {
    // Click button to open dropdown (triggers proper change detection with OnPush)
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    const checkmarks = fixture.nativeElement.querySelectorAll('[fill-rule="evenodd"]');
    expect(checkmarks.length).toBeGreaterThan(0);
  });

  it('should highlight current company in dropdown', () => {
    // Click button to open dropdown (triggers proper change detection with OnPush)
    const button = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();

    const highlightedItem = fixture.nativeElement.querySelector('.bg-primary-600');
    expect(highlightedItem).toBeTruthy();
  });

  it('should display placeholder when no company selected', () => {
    (mockCompanyStore.currentCompany as any).set(null);
    fixture.detectChanges();

    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Vybrat firmu');
  });

  it('should display company logo if available', () => {
    const companyWithLogo: Company = {
      ...mockCompany1,
      logoUrl: 'https://example.com/logo.png',
    };
    (mockCompanyStore.currentCompany as any).set(companyWithLogo);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img');
    expect(img?.src).toContain('logo.png');
  });

  it('should display initials fallback when no logo', () => {
    const element = fixture.nativeElement;
    const initialsDiv = element.querySelector('.bg-primary-600');
    expect(initialsDiv?.textContent).toContain('CO');
  });
});
