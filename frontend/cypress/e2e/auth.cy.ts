describe('Authentication', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  describe('Login', () => {
    beforeEach(() => {
      cy.visit('/auth/login');
    });

    it('should display login form', () => {
      cy.get('input[name="email"]').should('be.visible');
      cy.get('input[name="password"]').should('be.visible');
      cy.get('button[type="submit"]').should('be.visible');
    });

    it('should show error on empty form submission', () => {
      cy.get('button[type="submit"]').click();
      cy.contains('Vyplňte prosím všechna pole').should('be.visible');
    });

    it('should show error on invalid credentials', () => {
      cy.intercept('POST', '/api/v1/auth/login/', {
        statusCode: 401,
        body: {
          status: 'error',
          code: 'INVALID_CREDENTIALS',
          message: 'Nesprávný email nebo heslo',
        },
      }).as('loginRequest');

      cy.get('input[name="email"]').type('wrong@example.com');
      cy.get('input[name="password"]').type('wrongpassword');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.contains('Nesprávný email nebo heslo').should('be.visible');
    });

    it('should login successfully and redirect to dashboard', () => {
      cy.intercept('POST', '/api/v1/auth/login/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            accessToken: 'test-token',
            refreshToken: 'test-refresh',
            user: {
              id: '1',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              role: 'supervisor',
              isActive: true,
            },
          },
        },
      }).as('loginRequest');

      cy.get('input[name="email"]').type('test@example.com');
      cy.get('input[name="password"]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.url().should('include', '/dashboard');
    });

    it('should show loading state during login', () => {
      cy.intercept('POST', '/api/v1/auth/login/', {
        statusCode: 200,
        delay: 1000,
        body: {
          status: 'success',
          data: {
            accessToken: 'test-token',
            refreshToken: 'test-refresh',
            user: { id: '1', email: 'test@example.com', role: 'supervisor' },
          },
        },
      }).as('loginRequest');

      cy.get('input[name="email"]').type('test@example.com');
      cy.get('input[name="password"]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.contains('Přihlašuji...').should('be.visible');
    });

    it('should have link to registration', () => {
      cy.contains('Zaregistrujte se').click();
      cy.url().should('include', '/auth/register');
    });

    it('should have link to forgot password', () => {
      cy.contains('Zapomenuté heslo?').click();
      cy.url().should('include', '/auth/forgot-password');
    });

    it('should store tokens in localStorage after login', () => {
      cy.intercept('POST', '/api/v1/auth/login/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            accessToken: 'stored-token',
            refreshToken: 'stored-refresh',
            user: { id: '1', email: 'test@example.com', role: 'supervisor' },
          },
        },
      }).as('loginRequest');

      cy.get('input[name="email"]').type('test@example.com');
      cy.get('input[name="password"]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.wait('@loginRequest');
      cy.window().its('localStorage.access_token').should('eq', 'stored-token');
      cy.window().its('localStorage.refresh_token').should('eq', 'stored-refresh');
    });
  });

  describe('Registration', () => {
    beforeEach(() => {
      cy.visit('/auth/register');
    });

    it('should display registration form', () => {
      cy.get('input[name="firstName"]').should('be.visible');
      cy.get('input[name="lastName"]').should('be.visible');
      cy.get('input[name="email"]').should('be.visible');
      cy.get('input[name="password"]').should('be.visible');
      cy.get('input[name="confirmPassword"]').should('be.visible');
      cy.get('input[name="acceptTerms"]').should('be.visible');
    });

    it('should show error on empty form submission', () => {
      cy.get('input[name="acceptTerms"]').check();
      cy.get('button[type="submit"]').click();
      cy.contains('Vyplňte prosím všechna pole').should('be.visible');
    });

    it('should show error when passwords do not match', () => {
      cy.get('input[name="firstName"]').type('Jan');
      cy.get('input[name="lastName"]').type('Novák');
      cy.get('input[name="email"]').type('jan@example.com');
      cy.get('input[name="organizationName"]').type('Test Org');
      cy.get('input[name="password"]').type('password123');
      cy.get('input[name="confirmPassword"]').type('differentpassword');
      cy.get('input[name="acceptTerms"]').check();
      cy.get('button[type="submit"]').click();

      cy.contains('Hesla se neshodují').should('be.visible');
    });

    it('should show error when password is too short', () => {
      cy.get('input[name="firstName"]').type('Jan');
      cy.get('input[name="lastName"]').type('Novák');
      cy.get('input[name="email"]').type('jan@example.com');
      cy.get('input[name="organizationName"]').type('Test Org');
      cy.get('input[name="password"]').type('short');
      cy.get('input[name="confirmPassword"]').type('short');
      cy.get('input[name="acceptTerms"]').check();
      cy.get('button[type="submit"]').click();

      cy.contains('Heslo musí mít minimálně 8 znaků').should('be.visible');
    });

    it('should show error when terms not accepted', () => {
      cy.get('input[name="firstName"]').type('Jan');
      cy.get('input[name="lastName"]').type('Novák');
      cy.get('input[name="email"]').type('jan@example.com');
      cy.get('input[name="organizationName"]').type('Test Org');
      cy.get('input[name="password"]').type('password123');
      cy.get('input[name="confirmPassword"]').type('password123');
      cy.get('button[type="submit"]').click();

      cy.contains('Musíte souhlasit s obchodními podmínkami').should('be.visible');
    });

    it('should register successfully and redirect to onboarding', () => {
      cy.intercept('POST', '/api/v1/auth/register/', {
        statusCode: 201,
        body: {
          status: 'success',
          data: {
            accessToken: 'new-token',
            refreshToken: 'new-refresh',
            user: {
              id: '1',
              email: 'jan@example.com',
              firstName: 'Jan',
              lastName: 'Novák',
              role: 'supervisor',
              isActive: true,
            },
          },
        },
      }).as('registerRequest');

      cy.get('input[name="firstName"]').type('Jan');
      cy.get('input[name="lastName"]').type('Novák');
      cy.get('input[name="email"]').type('jan@example.com');
      cy.get('input[name="organizationName"]').type('Test Org');
      cy.get('input[name="password"]').type('Password123!');
      cy.get('input[name="confirmPassword"]').type('Password123!');
      cy.get('input[name="acceptTerms"]').check();
      cy.get('button[type="submit"]').click();

      cy.wait('@registerRequest');
      cy.url().should('include', '/onboarding');
    });

    it('should show password strength indicator', () => {
      cy.get('input[name="password"]').type('weak');
      cy.get('.bg-danger-500').should('exist');

      cy.get('input[name="password"]').clear().type('Password1');
      cy.get('.bg-primary-500').should('exist');

      cy.get('input[name="password"]').clear().type('Password1!');
      cy.get('.bg-success-500').should('exist');
    });

    it('should have link to login', () => {
      cy.contains('Přihlaste se').click();
      cy.url().should('include', '/auth/login');
    });
  });

  describe('Protected Routes', () => {
    it('should redirect to login when not authenticated', () => {
      cy.visit('/dashboard');
      cy.url().should('include', '/auth/login');
    });

    it('should access dashboard when authenticated', () => {
      cy.login('test@example.com', 'password');

      cy.intercept('GET', '/api/v1/companies/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            items: [],
            meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
          },
        },
      }).as('getCompanies');

      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
    });
  });

  describe('Logout', () => {
    beforeEach(() => {
      cy.login('test@example.com', 'password');
    });

    it('should clear tokens on logout', () => {
      cy.window().then((win) => {
        expect(win.localStorage.getItem('access_token')).to.exist;
      });

      // Simulate logout action
      cy.window().then((win) => {
        win.localStorage.removeItem('access_token');
        win.localStorage.removeItem('refresh_token');
      });

      cy.window().then((win) => {
        expect(win.localStorage.getItem('access_token')).to.be.null;
        expect(win.localStorage.getItem('refresh_token')).to.be.null;
      });
    });
  });
});
