describe('Content Approval Flow', () => {
  beforeEach(() => {
    cy.login('supervisor@example.com', 'password');

    // Mock companies
    cy.intercept('GET', '/api/v1/companies/', {
      statusCode: 200,
      body: {
        status: 'success',
        data: {
          items: [
            {
              id: 'c1',
              name: 'Test Company',
              status: 'active',
              pendingApprovals: 5,
            },
          ],
          meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
        },
      },
    }).as('getCompanies');
  });

  describe('Topics Approval', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/v1/topics/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            items: [
              {
                id: 't1',
                companyId: 'c1',
                personaId: 'p1',
                title: 'AI v moderním marketingu',
                description: 'Jak využít AI pro zvýšení engagement',
                month: '2024-01',
                status: 'pending_approval',
                personaName: 'Marketing Maven',
              },
              {
                id: 't2',
                companyId: 'c1',
                personaId: 'p2',
                title: 'Trendy sociálních sítí 2024',
                description: 'Přehled nejnovějších trendů',
                month: '2024-01',
                status: 'pending_approval',
                personaName: 'Tech Guru',
              },
            ],
            meta: { page: 1, pageSize: 20, total: 2, totalPages: 1 },
          },
        },
      }).as('getTopics');

      cy.visit('/content/topics');
    });

    it('should display pending topics', () => {
      cy.wait('@getTopics');
      cy.contains('AI v moderním marketingu').should('be.visible');
      cy.contains('Trendy sociálních sítí 2024').should('be.visible');
    });

    it('should show topic details', () => {
      cy.wait('@getTopics');
      cy.contains('AI v moderním marketingu').click();
      cy.contains('Jak využít AI pro zvýšení engagement').should('be.visible');
      cy.contains('Marketing Maven').should('be.visible');
    });

    it('should approve topic', () => {
      cy.intercept('POST', '/api/v1/topics/t1/approve/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 't1',
            status: 'approved',
          },
        },
      }).as('approveTopic');

      cy.wait('@getTopics');
      cy.contains('AI v moderním marketingu').click();
      cy.contains('Schválit', { matchCase: false }).click();

      cy.wait('@approveTopic');
      cy.contains('Schváleno', { matchCase: false }).should('be.visible');
    });

    it('should reject topic with feedback', () => {
      cy.intercept('POST', '/api/v1/topics/t1/approve/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 't1',
            status: 'rejected',
          },
        },
      }).as('rejectTopic');

      cy.wait('@getTopics');
      cy.contains('AI v moderním marketingu').click();
      cy.contains('Zamítnout', { matchCase: false }).click();

      cy.get('textarea').type('Potřebuje více konkrétních příkladů');
      cy.contains('Odeslat', { matchCase: false }).click();

      cy.wait('@rejectTopic');
    });

    it('should bulk approve topics', () => {
      cy.intercept('POST', '/api/v1/topics/bulk-approve/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: { approved: 2 },
        },
      }).as('bulkApprove');

      cy.wait('@getTopics');

      // Select all topics
      cy.get('input[type="checkbox"]').first().check();
      cy.contains('Schválit vybrané', { matchCase: false }).click();

      cy.wait('@bulkApprove');
    });

    it('should regenerate topic', () => {
      cy.intercept('POST', '/api/v1/topics/t1/regenerate/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 't1',
            title: 'Nový název tématu',
            status: 'pending_approval',
          },
        },
      }).as('regenerateTopic');

      cy.wait('@getTopics');
      cy.contains('AI v moderním marketingu').click();
      cy.contains('Regenerovat', { matchCase: false }).click();

      cy.get('textarea').type('Více se zaměř na praktické využití');
      cy.contains('Regenerovat', { matchCase: false }).click();

      cy.wait('@regenerateTopic');
    });
  });

  describe('Blog Posts Approval', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/v1/blog-posts/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            items: [
              {
                id: 'b1',
                companyId: 'c1',
                topicId: 't1',
                personaId: 'p1',
                title: 'Kompletní průvodce AI marketingem',
                content: '<h1>AI Marketing</h1><p>Detailed content...</p>',
                excerpt: 'Naučte se využít AI pro marketing',
                status: 'pending_approval',
                personaName: 'Marketing Maven',
                wordCount: 1500,
              },
            ],
            meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
          },
        },
      }).as('getBlogPosts');

      cy.visit('/content/blog-posts');
    });

    it('should display pending blog posts', () => {
      cy.wait('@getBlogPosts');
      cy.contains('Kompletní průvodce AI marketingem').should('be.visible');
    });

    it('should show blog post preview', () => {
      cy.wait('@getBlogPosts');
      cy.contains('Kompletní průvodce AI marketingem').click();
      cy.contains('AI Marketing').should('be.visible');
      cy.contains('1500', { matchCase: false }).should('be.visible'); // Word count
    });

    it('should approve blog post', () => {
      cy.intercept('POST', '/api/v1/blog-posts/b1/approve/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 'b1',
            status: 'approved',
          },
        },
      }).as('approveBlogPost');

      cy.wait('@getBlogPosts');
      cy.contains('Kompletní průvodce AI marketingem').click();
      cy.contains('Schválit', { matchCase: false }).click();

      cy.wait('@approveBlogPost');
    });

    it('should edit blog post before approval', () => {
      cy.intercept('PATCH', '/api/v1/blog-posts/b1/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 'b1',
            title: 'Upravený název',
          },
        },
      }).as('updateBlogPost');

      cy.wait('@getBlogPosts');
      cy.contains('Kompletní průvodce AI marketingem').click();
      cy.contains('Upravit', { matchCase: false }).click();

      cy.get('input[name="title"]').clear().type('Upravený název');
      cy.contains('Uložit', { matchCase: false }).click();

      cy.wait('@updateBlogPost');
    });
  });

  describe('Social Posts Approval', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/v1/social-posts/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            items: [
              {
                id: 's1',
                companyId: 'c1',
                blogPostId: 'b1',
                personaId: 'p1',
                platform: 'facebook',
                content: '🚀 Nový článek o AI marketingu! Přečtěte si více...',
                hashtags: ['#marketing', '#AI', '#business'],
                status: 'pending_approval',
                scheduledAt: '2024-01-15T10:00:00Z',
                imageUrl: 'https://example.com/image.jpg',
              },
              {
                id: 's2',
                companyId: 'c1',
                blogPostId: 'b1',
                personaId: 'p1',
                platform: 'instagram',
                content: '✨ AI mění marketing! #marketing #AI',
                hashtags: ['#marketing', '#AI'],
                status: 'pending_approval',
                scheduledAt: '2024-01-15T12:00:00Z',
              },
              {
                id: 's3',
                companyId: 'c1',
                blogPostId: 'b1',
                personaId: 'p1',
                platform: 'linkedin',
                content: 'Profesionální pohled na AI v marketingu...',
                hashtags: ['#marketing', '#AI', '#linkedin'],
                status: 'pending_approval',
                scheduledAt: '2024-01-15T14:00:00Z',
              },
            ],
            meta: { page: 1, pageSize: 20, total: 3, totalPages: 1 },
          },
        },
      }).as('getSocialPosts');

      cy.visit('/content/social-posts');
    });

    it('should display pending social posts', () => {
      cy.wait('@getSocialPosts');
      cy.contains('facebook', { matchCase: false }).should('be.visible');
      cy.contains('instagram', { matchCase: false }).should('be.visible');
      cy.contains('linkedin', { matchCase: false }).should('be.visible');
    });

    it('should filter by platform', () => {
      cy.wait('@getSocialPosts');
      cy.get('select[name="platform"]').select('facebook');
      cy.contains('instagram').should('not.exist');
    });

    it('should show post preview', () => {
      cy.wait('@getSocialPosts');
      cy.contains('Nový článek o AI marketingu').click();
      cy.contains('#marketing').should('be.visible');
      cy.contains('#AI').should('be.visible');
    });

    it('should approve social post and schedule', () => {
      cy.intercept('POST', '/api/v1/social-posts/s1/approve/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 's1',
            status: 'scheduled',
          },
        },
      }).as('approveSocialPost');

      cy.wait('@getSocialPosts');
      cy.contains('Nový článek o AI marketingu').click();
      cy.contains('Schválit a naplánovat', { matchCase: false }).click();

      cy.wait('@approveSocialPost');
    });

    it('should edit social post content', () => {
      cy.intercept('PATCH', '/api/v1/social-posts/s1/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 's1',
            content: 'Upravený text příspěvku',
          },
        },
      }).as('updateSocialPost');

      cy.wait('@getSocialPosts');
      cy.contains('Nový článek o AI marketingu').click();
      cy.contains('Upravit', { matchCase: false }).click();

      cy.get('textarea').clear().type('Upravený text příspěvku');
      cy.contains('Uložit', { matchCase: false }).click();

      cy.wait('@updateSocialPost');
    });

    it('should reschedule social post', () => {
      cy.intercept('PATCH', '/api/v1/social-posts/s1/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            id: 's1',
            scheduledAt: '2024-01-20T10:00:00Z',
          },
        },
      }).as('rescheduleSocialPost');

      cy.wait('@getSocialPosts');
      cy.contains('Nový článek o AI marketingu').click();
      cy.contains('Změnit čas', { matchCase: false }).click();

      cy.get('input[type="datetime-local"]').clear().type('2024-01-20T10:00');
      cy.contains('Uložit', { matchCase: false }).click();

      cy.wait('@rescheduleSocialPost');
    });
  });

  describe('Content Calendar', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/v1/content/calendar/*', {
        statusCode: 200,
        body: {
          status: 'success',
          data: [
            {
              id: 'e1',
              date: '2024-01-15',
              type: 'social_post',
              title: 'Facebook Post',
              platform: 'facebook',
              status: 'scheduled',
            },
            {
              id: 'e2',
              date: '2024-01-15',
              type: 'social_post',
              title: 'Instagram Post',
              platform: 'instagram',
              status: 'pending_approval',
            },
            {
              id: 'e3',
              date: '2024-01-20',
              type: 'blog_post',
              title: 'Blog Article',
              status: 'draft',
            },
          ],
        },
      }).as('getCalendar');

      cy.visit('/content/calendar');
    });

    it('should display calendar with events', () => {
      cy.wait('@getCalendar');
      cy.contains('Facebook Post').should('be.visible');
      cy.contains('Instagram Post').should('be.visible');
      cy.contains('Blog Article').should('be.visible');
    });

    it('should navigate between months', () => {
      cy.wait('@getCalendar');
      cy.contains('Další', { matchCase: false }).click();
      cy.wait('@getCalendar');
    });

    it('should show event details on click', () => {
      cy.wait('@getCalendar');
      cy.contains('Facebook Post').click();
      cy.contains('scheduled', { matchCase: false }).should('be.visible');
    });

    it('should filter calendar by status', () => {
      cy.wait('@getCalendar');
      cy.get('select[name="status"]').select('pending_approval');
      cy.contains('Instagram Post').should('be.visible');
      cy.contains('Facebook Post').should('not.exist');
    });
  });

  describe('Dashboard Overview', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/v1/dashboard/stats/', {
        statusCode: 200,
        body: {
          status: 'success',
          data: {
            pendingTopics: 3,
            pendingBlogPosts: 2,
            pendingSocialPosts: 5,
            scheduledPosts: 12,
            publishedThisMonth: 25,
          },
        },
      }).as('getDashboardStats');

      cy.visit('/dashboard');
    });

    it('should display pending approvals count', () => {
      cy.wait(['@getCompanies', '@getDashboardStats']);
      cy.contains('10', { matchCase: false }).should('be.visible'); // Total pending
    });

    it('should navigate to pending items from dashboard', () => {
      cy.wait(['@getCompanies', '@getDashboardStats']);
      cy.contains('Témata ke schválení', { matchCase: false }).click();
      cy.url().should('include', '/content/topics');
    });
  });
});
