/// <reference types="cypress" />

declare namespace Cypress {
  interface Chainable {
    login(email: string, password: string): Chainable<void>;
    mockApiResponse(method: string, url: string, response: object): Chainable<void>;
    getByTestId(testId: string): Chainable<JQuery<HTMLElement>>;
  }
}

Cypress.Commands.add('login', (email: string, password: string) => {
  cy.intercept('POST', '/api/v1/auth/login/', {
    statusCode: 200,
    body: {
      status: 'success',
      data: {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        user: {
          id: '1',
          email,
          firstName: 'Test',
          lastName: 'User',
          role: 'supervisor',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    },
  }).as('loginRequest');

  cy.window().then((win) => {
    win.localStorage.setItem('access_token', 'mock-access-token');
    win.localStorage.setItem('refresh_token', 'mock-refresh-token');
    win.localStorage.setItem(
      'user',
      JSON.stringify({
        id: '1',
        email,
        firstName: 'Test',
        lastName: 'User',
        role: 'supervisor',
        isActive: true,
      })
    );
  });
});

Cypress.Commands.add('mockApiResponse', (method: string, url: string, response: object) => {
  cy.intercept(method as any, url, {
    statusCode: 200,
    body: {
      status: 'success',
      data: response,
    },
  });
});

Cypress.Commands.add('getByTestId', (testId: string) => {
  return cy.get(`[data-testid="${testId}"]`);
});
