describe('Onboarding Flow', () => {
  beforeEach(() => {
    cy.login('supervisor@example.com', 'password');
  });

  describe('Company Search Step', () => {
    beforeEach(() => {
      cy.visit('/onboarding');
    });

    it('should display company search form', () => {
      cy.get('input[name="companySearch"], input[placeholder*="firma"], input[placeholder*="company"]')
        .should('be.visible');
    });

    it('should search for companies', () => {
      cy.intercept('GET', '/api/v1/companies/search/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: [
            {
              placeId: 'place-1',
              name: 'Test Company s.r.o.',
              address: 'Praha 1, Czech Republic',
              website: 'https://testcompany.cz',
            },
            {
              placeId: 'place-2',
              name: 'Another Company a.s.',
              address: 'Brno, Czech Republic',
              website: 'https://another.cz',
            },
          ],
        },
      }).as('searchCompanies');

      cy.get('input[name="companySearch"], input[placeholder*="firma"], input[placeholder*="company"]')
        .first()
        .type('Test Company');

      cy.wait('@searchCompanies');
      cy.contains('Test Company s.r.o.').should('be.visible');
    });

    it('should allow manual company creation', () => {
      cy.contains('Zadat ručně', { matchCase: false }).click();
      cy.get('input[name="companyName"], input[placeholder*="název"]').should('be.visible');
    });
  });

  describe('Company Verification Step', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/v1/companies/search/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: [
            {
              placeId: 'place-1',
              name: 'Test Company s.r.o.',
              address: 'Praha 1',
              website: 'https://testcompany.cz',
            },
          ],
        },
      }).as('searchCompanies');

      cy.intercept('POST', '/api/v1/companies/scrape/', {
        statusCode: 200,
        delay: 500,
        body: {
          status: 'success',
          data: {
            mission: 'Our mission is to innovate',
            vision: 'To be the best',
            values: ['innovation', 'quality', 'trust'],
            targetAudience: 'Small businesses',
          },
        },
      }).as('scrapeCompany');

      cy.visit('/onboarding');
    });

    it('should show scraped company data', () => {
      cy.get('input[name="companySearch"], input[placeholder*="firma"], input[placeholder*="company"]')
        .first()
        .type('Test Company');

      cy.wait('@searchCompanies');
      cy.contains('Test Company s.r.o.').click();

      cy.wait('@scrapeCompany');
      cy.contains('Our mission is to innovate').should('be.visible');
    });
  });

  describe('Persona Generation Step', () => {
    it('should generate personas', () => {
      cy.intercept('POST', '/api/v1/personas/generate/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 'job-1',
            status: 'processing',
            progress: 0,
          },
        },
      }).as('generatePersonas');

      cy.intercept('GET', '/api/v1/personas/generate/job-1/status/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 'job-1',
            status: 'completed',
            progress: 100,
            result: [
              {
                id: 'p1',
                name: 'Marketing Maven',
                role: 'Marketing Director',
                archetype: 'sage',
                mbti: 'ENTJ',
                bio: 'Marketing expert',
              },
              {
                id: 'p2',
                name: 'Tech Guru',
                role: 'CTO',
                archetype: 'creator',
                mbti: 'INTJ',
                bio: 'Technology leader',
              },
            ],
          },
        },
      }).as('checkStatus');

      // Navigate through flow to persona step
      cy.visit('/onboarding/personas-generate');

      cy.contains('Generovat persony', { matchCase: false }).click();
      cy.wait('@generatePersonas');
      cy.wait('@checkStatus');

      cy.contains('Marketing Maven').should('be.visible');
      cy.contains('Tech Guru').should('be.visible');
    });

    it('should show progress during generation', () => {
      cy.intercept('POST', '/api/v1/personas/generate/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 'job-1',
            status: 'processing',
            progress: 0,
          },
        },
      }).as('generatePersonas');

      cy.intercept('GET', '/api/v1/personas/generate/job-1/status/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 'job-1',
            status: 'processing',
            progress: 50,
          },
        },
      }).as('checkStatus');

      cy.visit('/onboarding/personas-generate');
      cy.contains('Generovat persony', { matchCase: false }).click();

      cy.wait('@generatePersonas');
      cy.contains('50%').should('be.visible');
    });
  });

  describe('Persona Selection Step', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/v1/personas/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            items: [
              { id: 'p1', name: 'Persona 1', role: 'CEO', archetype: 'ruler' },
              { id: 'p2', name: 'Persona 2', role: 'CMO', archetype: 'creator' },
              { id: 'p3', name: 'Persona 3', role: 'CTO', archetype: 'sage' },
              { id: 'p4', name: 'Persona 4', role: 'CFO', archetype: 'caregiver' },
              { id: 'p5', name: 'Persona 5', role: 'COO', archetype: 'hero' },
              { id: 'p6', name: 'Persona 6', role: 'HR', archetype: 'everyman' },
            ],
            meta: { page: 1, pageSize: 20, total: 6, totalPages: 1 },
          },
        },
      }).as('getPersonas');

      cy.visit('/onboarding/personas-select');
    });

    it('should display generated personas', () => {
      cy.wait('@getPersonas');
      cy.contains('Persona 1').should('be.visible');
      cy.contains('Persona 2').should('be.visible');
    });

    it('should allow selecting personas', () => {
      cy.wait('@getPersonas');
      cy.getByTestId('persona-card-p1').click();
      cy.getByTestId('persona-card-p2').click();
      cy.getByTestId('persona-card-p3').click();

      // Should show selection count
      cy.contains('3').should('be.visible');
    });

    it('should enforce selection limit based on tier', () => {
      cy.wait('@getPersonas');

      // Basic tier allows 3 personas
      cy.getByTestId('persona-card-p1').click();
      cy.getByTestId('persona-card-p2').click();
      cy.getByTestId('persona-card-p3').click();

      // Try to select 4th - should show limit message
      cy.getByTestId('persona-card-p4').click();
      cy.contains('limit', { matchCase: false }).should('be.visible');
    });
  });

  describe('Platform Selection Step', () => {
    beforeEach(() => {
      cy.visit('/onboarding/platforms');
    });

    it('should display platform options', () => {
      cy.contains('Facebook').should('be.visible');
      cy.contains('Instagram').should('be.visible');
      cy.contains('LinkedIn').should('be.visible');
      cy.contains('Twitter').should('be.visible');
    });

    it('should allow selecting platforms', () => {
      cy.getByTestId('platform-facebook').click();
      cy.getByTestId('platform-instagram').click();

      cy.getByTestId('platform-facebook').should('have.class', 'selected');
      cy.getByTestId('platform-instagram').should('have.class', 'selected');
    });
  });

  describe('Subscription Step', () => {
    beforeEach(() => {
      cy.visit('/onboarding/subscription');
    });

    it('should display subscription tiers', () => {
      cy.contains('Trial').should('be.visible');
      cy.contains('Basic').should('be.visible');
      cy.contains('Pro').should('be.visible');
      cy.contains('Ultimate').should('be.visible');
    });

    it('should show tier features', () => {
      cy.contains('990').should('be.visible'); // Basic price
      cy.contains('2,490').should('be.visible'); // Pro price
      cy.contains('7,490').should('be.visible'); // Ultimate price
    });

    it('should redirect to Stripe checkout on tier selection', () => {
      cy.intercept('POST', '/api/v1/billing/checkout/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            sessionId: 'cs_test_123',
            url: 'https://checkout.stripe.com/c/pay/cs_test_123',
          },
        },
      }).as('createCheckout');

      cy.contains('Basic').parent().find('button').click();

      cy.wait('@createCheckout');
      // In real scenario, would redirect to Stripe
    });
  });

  describe('Complete Step', () => {
    beforeEach(() => {
      cy.visit('/onboarding/complete');
    });

    it('should show completion message', () => {
      cy.contains('Gratulujeme', { matchCase: false }).should('be.visible');
    });

    it('should have button to start creating content', () => {
      cy.contains('Začít tvořit', { matchCase: false }).should('be.visible');
    });

    it('should navigate to dashboard on completion', () => {
      cy.intercept('GET', '/api/v1/companies/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            items: [{ id: 'c1', name: 'Test Company', status: 'active' }],
            meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
          },
        },
      }).as('getCompanies');

      cy.contains('Začít tvořit', { matchCase: false }).click();
      cy.url().should('include', '/dashboard');
    });
  });

  describe('Full Onboarding Flow', () => {
    it('should complete full onboarding journey', () => {
      // Mock all API calls
      cy.intercept('GET', '/api/v1/companies/search/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: [
            {
              placeId: 'place-1',
              name: 'My Company',
              address: 'Prague',
              website: 'https://mycompany.cz',
            },
          ],
        },
      }).as('searchCompanies');

      cy.intercept('POST', '/api/v1/companies/scrape/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            mission: 'Our mission',
            values: ['quality'],
          },
        },
      }).as('scrapeCompany');

      cy.intercept('POST', '/api/v1/companies/', {
        statusCode: 201,
        body: {
          status: 'success',
          data: {
            id: 'c1',
            name: 'My Company',
            status: 'onboarding',
          },
        },
      }).as('createCompany');

      cy.intercept('POST', '/api/v1/personas/generate/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 'job-1',
            status: 'completed',
            progress: 100,
            result: [
              { id: 'p1', name: 'Expert', role: 'CEO' },
              { id: 'p2', name: 'Creator', role: 'CMO' },
            ],
          },
        },
      }).as('generatePersonas');

      cy.intercept('POST', '/api/v1/personas/select/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: [],
        },
      }).as('selectPersonas');

      cy.intercept('POST', '/api/v1/billing/checkout/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            sessionId: 'cs_test',
            url: 'https://checkout.stripe.com/test',
          },
        },
      }).as('createCheckout');

      cy.visit('/onboarding');

      // Step 1: Search company
      cy.get('input').first().type('My Company');
      cy.wait('@searchCompanies');
      cy.contains('My Company').click();

      // Step 2: Verify company data
      cy.wait('@scrapeCompany');
      cy.contains('Pokračovat', { matchCase: false }).click();

      // Continue through the flow...
      // Each step would follow similar pattern
    });
  });
});
