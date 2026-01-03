import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { RegisterComponent } from './register.component';
import { AuthStore } from '../../core/stores/auth.store';
import { signal } from '@angular/core';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let mockAuthStore: Partial<InstanceType<typeof AuthStore>>;
  let routerSpy: jest.Mocked<Router>;

  beforeEach(async () => {
    mockAuthStore = {
      register: jest.fn().mockResolvedValue({
        user: { id: '1', email: 'test@example.com', role: 'supervisor' },
        accessToken: 'token',
        refreshToken: 'refresh',
      }),
      isAuthenticated: signal(false),
      user: signal(null),
      loading: signal(false),
      error: signal(null),
    };

    routerSpy = {
      navigate: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, FormsModule],
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: mockAuthStore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    routerSpy = TestBed.inject(Router) as jest.Mocked<Router>;
    jest.spyOn(routerSpy, 'navigate').mockImplementation(() => Promise.resolve(true));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display registration form', () => {
    const element = fixture.nativeElement;
    expect(element.querySelector('input[name="firstName"]')).toBeTruthy();
    expect(element.querySelector('input[name="lastName"]')).toBeTruthy();
    expect(element.querySelector('input[name="email"]')).toBeTruthy();
    expect(element.querySelector('input[name="password"]')).toBeTruthy();
    expect(element.querySelector('input[name="confirmPassword"]')).toBeTruthy();
    expect(element.querySelector('input[name="acceptTerms"]')).toBeTruthy();
  });

  it('should show error when required fields are empty', async () => {
    component.form.set({
      firstName: '',
      lastName: '',
      email: '',
      organizationName: '',
      password: '',
      confirmPassword: '',
      acceptTerms: true,
    });

    await component.onSubmit();

    expect(component.error()).toBe('Vyplnte prosim vsechna pole');
    expect(mockAuthStore.register).not.toHaveBeenCalled();
  });

  it('should show error when passwords do not match', async () => {
    component.form.set({
      firstName: 'Jan',
      lastName: 'Novak',
      email: 'jan@example.com',
      organizationName: 'Test Org',
      password: 'password123',
      confirmPassword: 'differentpassword',
      acceptTerms: true,
    });

    await component.onSubmit();

    expect(component.error()).toBe('Hesla se neshoduji');
  });

  it('should show error when password is too short', async () => {
    component.form.set({
      firstName: 'Jan',
      lastName: 'Novak',
      email: 'jan@example.com',
      organizationName: 'Test Org',
      password: 'short',
      confirmPassword: 'short',
      acceptTerms: true,
    });

    await component.onSubmit();

    expect(component.error()).toBe('Heslo musi mit minimalne 8 znaku');
  });

  it('should show error when terms not accepted', async () => {
    component.form.set({
      firstName: 'Jan',
      lastName: 'Novak',
      email: 'jan@example.com',
      organizationName: 'Test Org',
      password: 'password123',
      confirmPassword: 'password123',
      acceptTerms: false,
    });

    await component.onSubmit();

    expect(component.error()).toBe('Musite souhlasit s obchodnimi podminkami');
  });

  it('should call authStore.register with correct data', async () => {
    component.form.set({
      firstName: 'Jan',
      lastName: 'Novak',
      email: 'jan@example.com',
      organizationName: 'Test Org',
      password: 'password123',
      confirmPassword: 'password123',
      acceptTerms: true,
    });

    await component.onSubmit();

    expect(mockAuthStore.register).toHaveBeenCalledWith({
      email: 'jan@example.com',
      password: 'password123',
      firstName: 'Jan',
      lastName: 'Novak',
      organizationName: 'Test Org',
    });
  });

  it('should navigate to onboarding on successful registration', async () => {
    component.form.set({
      firstName: 'Jan',
      lastName: 'Novak',
      email: 'jan@example.com',
      organizationName: 'Test Org',
      password: 'password123',
      confirmPassword: 'password123',
      acceptTerms: true,
    });

    await component.onSubmit();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/onboarding']);
  });

  it('should show loading state during registration', async () => {
    component.form.set({
      firstName: 'Jan',
      lastName: 'Novak',
      email: 'jan@example.com',
      organizationName: 'Test Org',
      password: 'password123',
      confirmPassword: 'password123',
      acceptTerms: true,
    });

    const registerPromise = component.onSubmit();
    expect(component.loading()).toBe(true);

    await registerPromise;
    expect(component.loading()).toBe(false);
  });

  it('should show error on registration failure', async () => {
    (mockAuthStore.register as jest.Mock).mockRejectedValue(new Error('Email already exists'));

    component.form.set({
      firstName: 'Jan',
      lastName: 'Novak',
      email: 'existing@example.com',
      organizationName: 'Test Org',
      password: 'password123',
      confirmPassword: 'password123',
      acceptTerms: true,
    });

    await component.onSubmit();

    expect(component.error()).toBe('Email already exists');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  describe('password strength', () => {
    it('should return 0 for empty password', () => {
      component.form.update((f) => ({ ...f, password: '' }));
      expect(component.getPasswordStrength()).toBe(0);
    });

    it('should return 1 for password with 8+ characters', () => {
      component.form.update((f) => ({ ...f, password: 'aaaaaaaa' }));
      expect(component.getPasswordStrength()).toBe(1);
    });

    it('should return 2 for password with mixed case', () => {
      component.form.update((f) => ({ ...f, password: 'AaAaAaAa' }));
      expect(component.getPasswordStrength()).toBe(2);
    });

    it('should return 3 for password with mixed case and numbers', () => {
      component.form.update((f) => ({ ...f, password: 'AaAaAa12' }));
      expect(component.getPasswordStrength()).toBe(3);
    });

    it('should return 4 for strong password', () => {
      component.form.update((f) => ({ ...f, password: 'AaAa12!@' }));
      expect(component.getPasswordStrength()).toBe(4);
    });
  });

  describe('password strength color', () => {
    it('should return danger for weak password', () => {
      component.form.update((f) => ({ ...f, password: 'aaaaaaaa' }));
      expect(component.getPasswordStrengthColor()).toBe('bg-danger-500');
    });

    it('should return warning for medium password', () => {
      component.form.update((f) => ({ ...f, password: 'AaAaAaAa' }));
      expect(component.getPasswordStrengthColor()).toBe('bg-warning-500');
    });

    it('should return primary for good password', () => {
      component.form.update((f) => ({ ...f, password: 'AaAaAa12' }));
      expect(component.getPasswordStrengthColor()).toBe('bg-primary-500');
    });

    it('should return success for strong password', () => {
      component.form.update((f) => ({ ...f, password: 'AaAa12!@' }));
      expect(component.getPasswordStrengthColor()).toBe('bg-success-500');
    });
  });

  it('should have link to login', () => {
    const element = fixture.nativeElement;
    const loginLink = element.querySelector('a[href="/auth/login"]');
    expect(loginLink).toBeTruthy();
  });
});
