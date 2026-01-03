import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthStore } from '../../core/stores/auth.store';
import { signal } from '@angular/core';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockAuthStore: Partial<InstanceType<typeof AuthStore>>;
  let routerSpy: jest.Mocked<Router>;

  beforeEach(async () => {
    mockAuthStore = {
      login: jest.fn().mockResolvedValue({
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
      imports: [LoginComponent, FormsModule],
      providers: [
        provideRouter([]),
        { provide: AuthStore, useValue: mockAuthStore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    routerSpy = TestBed.inject(Router) as jest.Mocked<Router>;
    jest.spyOn(routerSpy, 'navigate').mockImplementation(() => Promise.resolve(true));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display login form', () => {
    const element = fixture.nativeElement;
    expect(element.querySelector('input[name="email"]')).toBeTruthy();
    expect(element.querySelector('input[name="password"]')).toBeTruthy();
    expect(element.querySelector('button[type="submit"]')).toBeTruthy();
  });

  it('should show error when submitting empty form', async () => {
    component.form.set({ email: '', password: '', rememberMe: false });

    await component.onSubmit();

    expect(component.error()).toBe('Vyplnte prosim vsechna pole');
    expect(mockAuthStore.login).not.toHaveBeenCalled();
  });

  it('should show error when email is empty', async () => {
    component.form.set({ email: '', password: 'password123', rememberMe: false });

    await component.onSubmit();

    expect(component.error()).toBe('Vyplnte prosim vsechna pole');
  });

  it('should show error when password is empty', async () => {
    component.form.set({ email: 'test@example.com', password: '', rememberMe: false });

    await component.onSubmit();

    expect(component.error()).toBe('Vyplnte prosim vsechna pole');
  });

  it('should call authStore.login with correct credentials', async () => {
    component.form.set({ email: 'test@example.com', password: 'password123', rememberMe: false });

    await component.onSubmit();

    expect(mockAuthStore.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  it('should navigate to dashboard on successful login', async () => {
    component.form.set({ email: 'test@example.com', password: 'password123', rememberMe: false });

    await component.onSubmit();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/app']);
  });

  it('should show loading state during login', async () => {
    component.form.set({ email: 'test@example.com', password: 'password123', rememberMe: false });

    const loginPromise = component.onSubmit();
    expect(component.loading()).toBe(true);

    await loginPromise;
    expect(component.loading()).toBe(false);
  });

  it('should show error message on login failure', async () => {
    (mockAuthStore.login as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

    component.form.set({ email: 'test@example.com', password: 'wrongpassword', rememberMe: false });

    await component.onSubmit();

    expect(component.error()).toBe('Invalid credentials');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('should clear error when starting new login attempt', async () => {
    component.error.set('Previous error');
    component.form.set({ email: 'test@example.com', password: 'password123', rememberMe: false });

    const loginPromise = component.onSubmit();

    expect(component.error()).toBeNull();
    await loginPromise;
  });

  it('should have remember me checkbox', () => {
    const element = fixture.nativeElement;
    expect(element.querySelector('input[name="rememberMe"]')).toBeTruthy();
  });

  it('should have link to registration', () => {
    const element = fixture.nativeElement;
    const registerLink = element.querySelector('a[href="/auth/register"]');
    expect(registerLink).toBeTruthy();
  });

  it('should have link to forgot password', () => {
    const element = fixture.nativeElement;
    const forgotLink = element.querySelector('a[href="/auth/forgot-password"]');
    expect(forgotLink).toBeTruthy();
  });
});
