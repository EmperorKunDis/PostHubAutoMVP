import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PersonaService } from './persona.service';
import { Persona, ApiResponse, PaginatedResponse, JobStatus } from '../../core/models';

describe('PersonaService', () => {
  let service: PersonaService;
  let httpMock: HttpTestingController;

  const mockPersona: Persona = {
    id: 'p1',
    companyId: 'c1',
    name: 'Marketing Maven',
    archetype: 'sage', // changed from thought_leader
    mbti: 'ENTJ',
    age: 38,
    jobTitlePublic: 'Marketing Director', // changed from occupation
    originStory: 'Experienced marketing professional', // changed from backstory

    // Writing Style (flattened)
    vocabularyLevel: 'moderate', // mapped from writingStyle.vocabulary
    sentenceStyle: 'professional', // mapped from writingStyle.tone
    humorLevel: 3,
    formalityLevel: 8,
    sentenceLengthPref: 'medium',
    emojiUsage: 'minimal',
    usesRhetoricalQuestions: false,
    usesFillers: false,
    culturalReferences: [],
    catchphrases: [],
    signaturePhrases: [],
    visualHooks: [],

    // Visual Style
    visualStyle: 'photography', // changed to string
    colorPalette: ['#3B82F6', '#6366F1'],

    // Psychology (flattened/mapped)
    motivators: ['growth', 'influence'],
    values: ['creativity', 'results'],
    coreValues: ['creativity'],
    frustrations: ['irrelevance'],
    petPeeves: [],

    // Required properties
    status: 'active',
    isAiGenerated: false,
    bigFiveTraits: {},
    archetypeMix: {},
    expertiseTopics: [],
    contentAngles: [],
    knowledgeGaps: [],
    contrarianOpinions: [],
    favoriteTools: [],
    hobbies: [],
    favoriteMedia: [],
    // communicationPreferences removed as it doesn't exist on Persona interface

    // Meta
    isActive: true,
    isSelected: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',

    // Other required arrays
    secondaryTopics: [],
    openingHooks: [],
    signOffs: [],
    aiInstructionStrength: 'medium',
    aiConsistencyCheck: true,
    aiHallucinationBrake: 'high',
    aiReferenceTexts: [],
    aiDoNotSay: [],
    usesEngagementBaiting: false
  };

  const mockJobStatus: JobStatus = {
    id: 'job-1',
    status: 'processing',
    progress: 50,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PersonaService],
    });

    service = TestBed.inject(PersonaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getPersonas', () => {
    it('should return list of personas for company', async () => {
      const mockResponse: ApiResponse<PaginatedResponse<Persona>> = {
        status: 'success',
        data: {
          items: [mockPersona],
          meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
        },
      };

      const promise = service.getPersonas('c1');

      const req = httpMock.expectOne('/api/v1/personas/?companyId=c1');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      const result = await promise;
      expect(result).toEqual([mockPersona]);
    });
  });

  describe('getPersona', () => {
    it('should return a single persona', fakeAsync(() => {
      service.getPersona('p1').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual(mockPersona);
      });

      const req = httpMock.expectOne('/api/v1/personas/p1/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: mockPersona });

      tick();
    }));
  });

  describe('generatePersonas', () => {
    it('should start persona generation job', fakeAsync(() => {
      const generateData = {
        companyId: 'c1',
        count: 6,
      };

      service.generatePersonas(generateData).subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.id).toBe('job-1');
        expect(response.data.status).toBe('processing');
      });

      const req = httpMock.expectOne('/api/v1/personas/generate/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(generateData);
      req.flush({ status: 'success', data: mockJobStatus });

      tick();
    }));
  });

  describe('getGenerationStatus', () => {
    it('should return generation job status', fakeAsync(() => {
      service.getGenerationStatus('job-1').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.progress).toBe(50);
      });

      const req = httpMock.expectOne('/api/v1/personas/generate/job-1/status/');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: mockJobStatus });

      tick();
    }));

    it('should return completed status with result', fakeAsync(() => {
      const completedJob: JobStatus = {
        ...mockJobStatus,
        status: 'completed',
        progress: 100,
        result: [mockPersona],
      };

      service.getGenerationStatus('job-1').subscribe((response) => {
        expect(response.data.status).toBe('completed');
        expect(response.data.result).toEqual([mockPersona]);
      });

      const req = httpMock.expectOne('/api/v1/personas/generate/job-1/status/');
      req.flush({ status: 'success', data: completedJob });

      tick();
    }));

    it('should return failed status with error', fakeAsync(() => {
      const failedJob: JobStatus = {
        ...mockJobStatus,
        status: 'failed',
        progress: 30,
        error: 'AI service unavailable',
      };

      service.getGenerationStatus('job-1').subscribe((response) => {
        expect(response.data.status).toBe('failed');
        expect(response.data.error).toBe('AI service unavailable');
      });

      const req = httpMock.expectOne('/api/v1/personas/generate/job-1/status/');
      req.flush({ status: 'success', data: failedJob });

      tick();
    }));
  });

  describe('selectPersonas', () => {
    it('should select personas for company', fakeAsync(() => {
      const selectData = {
        companyId: 'c1',
        personaIds: ['p1', 'p2', 'p3'],
      };

      service.selectPersonas(selectData).subscribe((response) => {
        expect(response.status).toBe('success');
      });

      const req = httpMock.expectOne('/api/v1/personas/select/');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(selectData);
      req.flush({ status: 'success', data: [mockPersona] });

      tick();
    }));
  });

  describe('updatePersona', () => {
    it('should update persona', fakeAsync(() => {
      const updateData = { name: 'Updated Name' };

      service.updatePersona('p1', updateData).subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.name).toBe('Updated Name');
      });

      const req = httpMock.expectOne('/api/v1/personas/p1/');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(updateData);
      req.flush({
        status: 'success',
        data: { ...mockPersona, name: 'Updated Name' },
      });

      tick();
    }));
  });

  describe('togglePersonaActive', () => {
    it('should toggle persona active state', fakeAsync(() => {
      service.togglePersonaActive('p1', false).subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data.isActive).toBe(false);
      });

      const req = httpMock.expectOne('/api/v1/personas/p1/');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ isActive: false });
      req.flush({
        status: 'success',
        data: { ...mockPersona, isActive: false },
      });

      tick();
    }));
  });
});
