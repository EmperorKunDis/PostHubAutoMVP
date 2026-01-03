import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { PersonaStore } from './persona.store';
import { PersonaService } from '../../data/services/persona.service';
import { Persona, JobStatus } from '../models';

describe('PersonaStore', () => {
  let store: InstanceType<typeof PersonaStore>;
  let personaServiceSpy: jest.Mocked<PersonaService>;

  const mockPersona1: Persona = {
    id: 'p1',
    companyId: 'c1',
    name: 'Tech Expert',
    archetype: 'sage', // changed from thought_leader
    mbti: 'INTJ',
    age: 35,
    jobTitlePublic: 'CTO', // changed from occupation
    originStory: 'Expert bio', // changed from backstory

    // Writing Style (flattened)
    vocabularyLevel: 'sophisticated',
    sentenceStyle: 'professional',
    humorLevel: 2,
    formalityLevel: 9,
    sentenceLengthPref: 'medium',
    emojiUsage: 'none',
    usesRhetoricalQuestions: false,
    usesFillers: false,
    culturalReferences: [],
    catchphrases: [],
    signaturePhrases: [],
    visualHooks: [],

    // Visual Style
    visualStyle: 'minimalist', // changed to string
    colorPalette: ['#000000'],

    // Psychology
    motivators: ['innovation'],
    values: ['excellence'],
    coreValues: ['excellence'],
    frustrations: ['stagnation'],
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

  const mockPersona2: Persona = {
    ...mockPersona1,
    id: 'p2',
    name: 'Marketing Lead',
    jobTitlePublic: 'CMO',
    isActive: true,
    isSelected: true,
  };

  const mockPersona3: Persona = {
    ...mockPersona1,
    id: 'p3',
    name: 'Inactive Persona',
    isActive: false,
    isSelected: false,
  };

  beforeEach(() => {
    personaServiceSpy = {
      getPersonas: jest.fn(),
      getPersona: jest.fn(),
      generatePersonas: jest.fn(),
      getGenerationStatus: jest.fn(),
      selectPersonas: jest.fn(),
      updatePersona: jest.fn(),
      togglePersonaActive: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        PersonaStore,
        { provide: PersonaService, useValue: personaServiceSpy },
      ],
    });

    store = TestBed.inject(PersonaStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have empty personas list', () => {
      expect(store.personas()).toEqual([]);
    });

    it('should have empty selectedPersonaIds', () => {
      expect(store.selectedPersonaIds()).toEqual([]);
    });

    it('should not be loading', () => {
      expect(store.loading()).toBe(false);
    });

    it('should not be generating', () => {
      expect(store.generating()).toBe(false);
    });
  });

  describe('loadPersonas', () => {
    it('should load personas for company', async () => {
      personaServiceSpy.getPersonas.mockResolvedValue([mockPersona1, mockPersona2]);

      await store.loadPersonas('c1');

      expect(store.personas()).toEqual([mockPersona1, mockPersona2]);
      expect(store.loading()).toBe(false);
    });

    it('should set error on failure', async () => {
      personaServiceSpy.getPersonas.mockRejectedValue(new Error('Network error'));

      await store.loadPersonas('c1');

      expect(store.error()).toBe('Failed to load personas');
    });
  });

  describe('generatePersonas', () => {
    const mockJobStatus: JobStatus = {
      id: 'job-1',
      status: 'processing',
      progress: 0,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    it('should start generation and return job status', async () => {
      personaServiceSpy.generatePersonas.mockReturnValue(
        of({ status: 'success', data: mockJobStatus })
      );

      const result = await store.generatePersonas({ companyId: 'c1', count: 6 });

      expect(result).toEqual(mockJobStatus);
      expect(store.generating()).toBe(true);
      expect(store.generationJob()).toEqual(mockJobStatus);
    });

    it('should set error on generation failure', async () => {
      personaServiceSpy.generatePersonas.mockReturnValue(
        throwError(() => new Error('AI service unavailable'))
      );

      await expect(store.generatePersonas({ companyId: 'c1', count: 6 })).rejects.toThrow();

      expect(store.error()).toBe('Nepodarilo se spustit generovani person');
      expect(store.generating()).toBe(false);
    });
  });

  describe('checkGenerationStatus', () => {
    it('should return completed status with result', async () => {
      const completedJob: JobStatus = {
        id: 'job-1',
        status: 'completed',
        progress: 100,
        result: [mockPersona1, mockPersona2],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };
      personaServiceSpy.getGenerationStatus.mockReturnValue(
        of({ status: 'success', data: completedJob })
      );

      const result = await store.checkGenerationStatus('job-1');

      expect(result.completed).toBe(true);
      expect(result.result).toEqual([mockPersona1, mockPersona2]);
      expect(store.generating()).toBe(false);
    });

    it('should return in-progress status', async () => {
      const processingJob: JobStatus = {
        id: 'job-1',
        status: 'processing',
        progress: 50,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };
      personaServiceSpy.getGenerationStatus.mockReturnValue(
        of({ status: 'success', data: processingJob })
      );

      const result = await store.checkGenerationStatus('job-1');

      expect(result.completed).toBe(false);
      expect(result.progress).toBe(50);
    });

    it('should return failed status with error', async () => {
      const failedJob: JobStatus = {
        id: 'job-1',
        status: 'failed',
        progress: 30,
        error: 'Generation failed',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };
      personaServiceSpy.getGenerationStatus.mockReturnValue(
        of({ status: 'success', data: failedJob })
      );

      const result = await store.checkGenerationStatus('job-1');

      expect(result.completed).toBe(true);
      expect(result.error).toBe('Generation failed');
      expect(store.error()).toBe('Generation failed');
    });
  });

  describe('togglePersonaSelection', () => {
    it('should add persona to selection', () => {
      store.togglePersonaSelection('p1');

      expect(store.selectedPersonaIds()).toContain('p1');
    });

    it('should remove persona from selection', () => {
      store.togglePersonaSelection('p1');
      store.togglePersonaSelection('p1');

      expect(store.selectedPersonaIds()).not.toContain('p1');
    });

    it('should maintain multiple selections', () => {
      store.togglePersonaSelection('p1');
      store.togglePersonaSelection('p2');

      expect(store.selectedPersonaIds()).toEqual(['p1', 'p2']);
    });
  });

  describe('setSelectedPersonas', () => {
    it('should set selected persona IDs', () => {
      store.setSelectedPersonas(['p1', 'p2', 'p3']);

      expect(store.selectedPersonaIds()).toEqual(['p1', 'p2', 'p3']);
    });
  });

  describe('confirmPersonaSelection', () => {
    beforeEach(async () => {
      personaServiceSpy.getPersonas.mockResolvedValue([mockPersona1, mockPersona2, mockPersona3]);
      await store.loadPersonas('c1');
    });

    it('should confirm selection and update personas', async () => {
      personaServiceSpy.selectPersonas.mockReturnValue(
        of({ status: 'success', data: [mockPersona1, mockPersona2] })
      );

      await store.confirmPersonaSelection({ companyId: 'c1', personaIds: ['p1', 'p2'] });

      const personas = store.personas();
      expect(personas.find((p) => p.id === 'p1')?.isSelected).toBe(true);
      expect(personas.find((p) => p.id === 'p3')?.isSelected).toBe(false);
      expect(store.selectedPersonaIds()).toEqual([]);
    });

    it('should set error on failure', async () => {
      personaServiceSpy.selectPersonas.mockReturnValue(
        throwError(() => new Error('Selection failed'))
      );

      await expect(
        store.confirmPersonaSelection({ companyId: 'c1', personaIds: ['p1'] })
      ).rejects.toThrow();

      expect(store.error()).toBe('Nepodarilo se ulozit vyber person');
    });
  });

  describe('computed properties', () => {
    beforeEach(async () => {
      personaServiceSpy.getPersonas.mockResolvedValue([mockPersona1, mockPersona2, mockPersona3]);
      await store.loadPersonas('c1');
    });

    it('should compute activePersonas', () => {
      const active = store.activePersonas();
      expect(active).toHaveLength(2);
      expect(active.every((p) => p.isActive && p.isSelected)).toBe(true);
    });

    it('should compute personasCount', () => {
      expect(store.personasCount()).toBe(3);
    });

    it('should compute activeCount', () => {
      expect(store.activeCount()).toBe(2);
    });

    it('should compute selectedPersonas', () => {
      store.setSelectedPersonas(['p1', 'p2']);

      const selected = store.selectedPersonas();
      expect(selected).toHaveLength(2);
      expect(selected.map((p) => p.id)).toEqual(['p1', 'p2']);
    });

    it('should compute isGenerating', () => {
      expect(store.isGenerating()).toBe(false);
    });

    it('should compute generationProgress', () => {
      expect(store.generationProgress()).toBe(0);
    });
  });

  describe('reset', () => {
    it('should reset to initial state', async () => {
      personaServiceSpy.getPersonas.mockResolvedValue([mockPersona1]);
      await store.loadPersonas('c1');
      store.setSelectedPersonas(['p1']);

      store.reset();

      expect(store.personas()).toEqual([]);
      expect(store.selectedPersonaIds()).toEqual([]);
      expect(store.generating()).toBe(false);
    });
  });

  describe('clearError', () => {
    it('should clear error', async () => {
      personaServiceSpy.getPersonas.mockRejectedValue(new Error('Error'));
      await store.loadPersonas('c1');

      expect(store.error()).toBeTruthy();

      store.clearError();

      expect(store.error()).toBeNull();
    });
  });
});
