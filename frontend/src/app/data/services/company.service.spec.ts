import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CompanyService } from './company.service';
import { Company, ApiResponse, PaginatedResponse, CompanyDNA, CompanySearchResult } from '../../core/models';

describe('CompanyService', () => {
  let service: CompanyService;
  let httpMock: HttpTestingController;

  const mockCompany: Company = {
    id: 'c1',
    organizationId: 'org-1',
    name: 'Test Company',
    slug: 'test-company',
    status: 'active',
    industry: 'Technology',
    website: 'https://test.com',
    personaCount: 3,
    pendingApprovals: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockCompanyDNA: CompanyDNA = {
    id: 'dna-1',
    companyId: 'c1',
    mission: 'Our mission',
    vision: 'Our vision',
    values: ['innovation', 'quality'],
    targetAudience: 'Tech professionals',
    toneFormalCasual: 5,
    toneSeriousPlayful: 7,
    toneRespectfulIrreverent: 3,
    toneMatterOfFactEnthusiastic: 8,
    // brandColors is not in CompanyDNA interface, checking flattened color props
    primaryColor: '#3B82F6',
    secondaryColor: '#6366F1',
    accentColor: '#F59E0B',

    hashtags: ['#tech', '#innovation'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',

    // Required properties
    emojiStyle: [],
    forbiddenWords: [],
    operatingMarkets: [],
    keyPartners: [],
    topHashtags: [],
    influencerMentions: [],
    socialHandles: {},
    topKeywordsOrganic: [],
    technologyStack: {},
    awards: [],
    certifications: [],
    pressMentions: [],
    audienceInterests: [],
    audiencePainPoints: [],
    audienceDesires: [],
    productCategories: [],
    supportChannels: [],
    isLocalBusiness: false,
    openingHours: {},
    hasParking: false,
    wheelchairAccess: false,
    petFriendly: false,
    contentThemes: [],
    industryTopics: [],
    preferredWords: [],
    avoidedWords: [],
    competitors: [],
    aiSafetyLevel: 'standard',
    aiCreativityTemp: 0.7,
    aiPostLengthPref: 'medium',
    aiEmojiDensity: 'moderate',
    aiLanguageVariant: 'en-US',
    aiNegativePrompts: []
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CompanyService],
    });

    service = TestBed.inject(CompanyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCompanies', () => {
    it('should return list of companies', async () => {
      const mockResponse: ApiResponse<PaginatedResponse<Company>> = {
        status: 'success',
        data: {
          items: [mockCompany],
          meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
        },
      };

      const promise = service.getCompanies();

      const req = httpMock.expectOne('/api/v1/companies/');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      const result = await promise;
      expect(result).toEqual([mockCompany]);
    });
  });

  describe('getCompany', () => {
    it('should return a single company', fakeAsync(() => {
      service.getCompany('c1').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual(mockCompany);
      });

      const req = httpMock.expectOne('/api/v1/companies/c1/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: mockCompany });

      tick();
    }));
  });

  describe('createCompany', () => {
    it('should create and return new company', async () => {
      const createDto = {
        name: 'New Company',
        website: 'https://new.com',
        industry: 'Finance',
      };

      const promise = service.createCompany(createDto);

      const req = httpMock.expectOne('/api/v1/companies/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createDto);
      req.flush({ status: 'success', data: { ...mockCompany, ...createDto } });

      const result = await promise;
      expect(result.name).toBe('New Company');
    });
  });

  describe('updateCompany', () => {
    it('should update and return company', fakeAsync(() => {
      const updateDto = { name: 'Updated Company' };

      service.updateCompany('c1', updateDto).subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.name).toBe('Updated Company');
      });

      const req = httpMock.expectOne('/api/v1/companies/c1/');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(updateDto);
      req.flush({
        status: 'success',
        data: { ...mockCompany, name: 'Updated Company' },
      });

      tick();
    }));
  });

  describe('deleteCompany', () => {
    it('should delete company', fakeAsync(() => {
      service.deleteCompany('c1').subscribe();

      const req = httpMock.expectOne('/api/v1/companies/c1/');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);

      tick();
    }));
  });

  describe('searchCompanies', () => {
    it('should search companies by query', fakeAsync(() => {
      const searchResults: CompanySearchResult[] = [
        {
          placeId: 'place-1',
          name: 'Test Company',
          address: '123 Test St',
          website: 'https://test.com',
        },
      ];

      service.searchCompanies('test').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual(searchResults);
      });

      const req = httpMock.expectOne('/api/v1/companies/search/?q=test');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: searchResults });

      tick();
    }));

    it('should encode special characters in query', fakeAsync(() => {
      service.searchCompanies('test & company').subscribe();

      const req = httpMock.expectOne('/api/v1/companies/search/?q=test%20%26%20company');
      req.flush({ status: 'success', data: [] });

      tick();
    }));
  });

  describe('scrapeCompanyData', () => {
    it('should scrape company data', fakeAsync(() => {
      service.scrapeCompanyData('place-123').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.mission).toBe('Scraped mission');
      });

      const req = httpMock.expectOne('/api/v1/companies/scrape/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ name: 'place-123', website: '' });
      req.flush({
        status: 'success',
        data: { mission: 'Scraped mission' },
      });

      tick();
    }));
  });

  describe('getCompanyDNA', () => {
    it('should return company DNA', fakeAsync(() => {
      service.getCompanyDNA('c1').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual(mockCompanyDNA);
      });

      const req = httpMock.expectOne('/api/v1/companies/c1/dna/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: mockCompanyDNA });

      tick();
    }));
  });

  describe('updateCompanyDNA', () => {
    it('should update company DNA', fakeAsync(() => {
      const updateData = { mission: 'Updated mission' };

      service.updateCompanyDNA('c1', updateData).subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.mission).toBe('Updated mission');
      });

      const req = httpMock.expectOne('/api/v1/companies/c1/dna/');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(updateData);
      req.flush({
        status: 'success',
        data: { ...mockCompanyDNA, mission: 'Updated mission' },
      });

      tick();
    }));
  });
});
