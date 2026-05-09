import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const initialAiState = { status: 'idle', lastRequest: null, lastResponse: null, error: null, cacheHits: 0 };
const initialSessionState = { activeSessionId: null, mode: 'adaptive', startedAt: null, targetQuestions: 8, targetXp: 120 };
const initialSimulationState = { activeScenarioId: null, conversation: [], customerState: null, evaluation: null };
const initialRecommendationState = { items: [], generatedAt: null };
const initialSettingsState = { theme: 'premium', reducedMotion: false, offlineMode: false, coachMode: 'balanced' };
const initialAnalyticsState = { currentSession: null, lastEvents: [] };

export const useAppStore = create(persist((set, get) => ({
  user: null,
  session: initialSessionState,
  progress: null,
  ai: initialAiState,
  simulation: initialSimulationState,
  recommendations: initialRecommendationState,
  settings: initialSettingsState,
  analytics: initialAnalyticsState,

  hydrateAppState: ({ profile, progress } = {}) => set((state) => ({
    user: profile || state.user,
    progress: progress || state.progress,
  })),

  setUser: (user) => set({ user }),
  setProgress: (progress) => set({ progress }),

  startLearningSession: (payload = {}) => set({ session: { ...initialSessionState, ...payload, startedAt: new Date().toISOString(), activeSessionId: crypto.randomUUID?.() || `session-${Date.now()}` } }),
  updateLearningSession: (patch = {}) => set((state) => ({ session: { ...state.session, ...patch } })),
  finishLearningSession: () => set((state) => ({ session: { ...state.session, finishedAt: new Date().toISOString() } })),

  setAiRequest: (request) => set((state) => ({ ai: { ...state.ai, status: 'loading', lastRequest: request, error: null } })),
  setAiResponse: (response, cacheHit = false) => set((state) => ({ ai: { ...state.ai, status: 'ready', lastResponse: response, cacheHits: state.ai.cacheHits + (cacheHit ? 1 : 0), error: null } })),
  setAiError: (error) => set((state) => ({ ai: { ...state.ai, status: 'error', error: error?.message || String(error) } })),

  setSimulationState: (patch = {}) => set((state) => ({ simulation: { ...state.simulation, ...patch } })),
  resetSimulationState: () => set({ simulation: initialSimulationState }),

  setRecommendations: (items = []) => set({ recommendations: { items, generatedAt: new Date().toISOString() } }),
  updateSettings: (patch = {}) => set((state) => ({ settings: { ...state.settings, ...patch } })),

  trackLocalEvent: (event) => set((state) => ({ analytics: { ...state.analytics, lastEvents: [{ ...event, createdAt: new Date().toISOString() }, ...state.analytics.lastEvents].slice(0, 50) } })),

  selectProgressSlice: () => get().progress,
  selectSettingsSlice: () => get().settings,
}), {
  name: 'rmia-zustand-shell-v1',
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ user: state.user, session: state.session, settings: state.settings, recommendations: state.recommendations }),
}));

export const selectUser = (state) => state.user;
export const selectProgress = (state) => state.progress;
export const selectSession = (state) => state.session;
export const selectAiState = (state) => state.ai;
export const selectSimulationState = (state) => state.simulation;
export const selectRecommendations = (state) => state.recommendations.items;
export const selectSettings = (state) => state.settings;
