import { computed, inject } from '@angular/core';
import {
  signalStore,
  withState,
  withComputed,
  withMethods,
  patchState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { PersonaService } from '../../data/services/persona.service';
import { Persona, GeneratePersonasRequest, SelectPersonasRequest, JobStatus } from '../models';

interface PersonaState {
  personas: Persona[];
  selectedPersonaIds: string[];
  loading: boolean;
  generating: boolean;
  generationJob: JobStatus | null;
  error: string | null;
}

const initialState: PersonaState = {
  personas: [],
  selectedPersonaIds: [],
  loading: false,
  generating: false,
  generationJob: null,
  error: null,
};

export const PersonaStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((state) => ({
    activePersonas: computed(() =>
      state.personas().filter((p) => p.isActive && p.isSelected)
    ),
    selectedPersonas: computed(() =>
      state.personas().filter((p) =>
        state.selectedPersonaIds().includes(p.id)
      )
    ),
    personasCount: computed(() => state.personas().length),
    activeCount: computed(() =>
      state.personas().filter((p) => p.isActive && p.isSelected).length
    ),
    isGenerating: computed(() => state.generating()),
    generationProgress: computed(() => state.generationJob()?.progress ?? 0),
  })),
  withMethods((store, personaService = inject(PersonaService)) => ({
    async loadPersonas(companyId: string) {
      patchState(store, { loading: true, error: null });
      try {
        const personas = await personaService.getPersonas(companyId);
        patchState(store, {
          personas,
          loading: false,
        });
      } catch (error) {
        patchState(store, {
          loading: false,
          error: 'Failed to load personas',
        });
      }
    },

    async generatePersonas(data: GeneratePersonasRequest) {
      patchState(store, { generating: true, error: null });
      try {
        const response = await firstValueFrom(personaService.generatePersonas(data));
        if (response?.status === 'success') {
          patchState(store, { generationJob: response.data });
          return response.data;
        }
        throw new Error('Generation failed');
      } catch (error) {
        patchState(store, {
          generating: false,
          error: 'Nepodarilo se spustit generovani person',
        });
        throw error;
      }
    },

    async checkGenerationStatus(jobId: string) {
      try {
        const response = await firstValueFrom(personaService.getGenerationStatus(jobId));
        if (response?.status === 'success') {
          const job = response.data;
          patchState(store, { generationJob: job });

          if (job.status === 'completed') {
            patchState(store, { generating: false });
            return { completed: true, result: job.result };
          }
          if (job.status === 'failed') {
            patchState(store, {
              generating: false,
              error: job.error || 'Generovani selhalo',
            });
            return { completed: true, error: job.error };
          }
          return { completed: false, progress: job.progress };
        }
        throw new Error('Status check failed');
      } catch (error) {
        patchState(store, {
          generating: false,
          error: 'Nepodarilo se zjistit stav generovani',
        });
        throw error;
      }
    },

    togglePersonaSelection(personaId: string) {
      const current = store.selectedPersonaIds();
      const updated = current.includes(personaId)
        ? current.filter((id) => id !== personaId)
        : [...current, personaId];
      patchState(store, { selectedPersonaIds: updated });
    },

    setSelectedPersonas(personaIds: string[]) {
      patchState(store, { selectedPersonaIds: personaIds });
    },

    async confirmPersonaSelection(data: SelectPersonasRequest) {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(personaService.selectPersonas(data));
        if (response?.status === 'success') {
          const updatedPersonas = store.personas().map((p) => ({
            ...p,
            isSelected: data.personaIds.includes(p.id),
          }));
          patchState(store, {
            personas: updatedPersonas,
            selectedPersonaIds: [],
            loading: false,
          });
          return response.data;
        }
        throw new Error('Selection failed');
      } catch (error) {
        patchState(store, {
          loading: false,
          error: 'Nepodarilo se ulozit vyber person',
        });
        throw error;
      }
    },

    clearError() {
      patchState(store, { error: null });
    },

    reset() {
      patchState(store, initialState);
    },
  }))
);
