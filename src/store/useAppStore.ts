import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CATEGORY_LABELS, type Question } from '../data/types';
import { DEFAULT_DOMAIN, DOMAIN_BY_ID, DOMAIN_OF_CATEGORY, isDomainId, type DomainId } from '../data/domains';
import { bucurie, statRaspuns } from '../lib/statistici';
import { plainAnswer } from '../lib/robotQuiz';
import type { AppSettings, QuestionProgress, ReviewLogEntry } from '../data/progress';
import { DEFAULT_SETTINGS, EMPTY_PROGRESS, clampTimerSeconds } from '../data/progress';
import { review, type Rating } from '../lib/scheduler';
import { buildExport, validateImport, type ExportedData } from '../lib/storage';

// The API key is kept only for the open tab: this origin (talantul-in-negot.github.io) is shared with the other apps,
// which could read anything written to localStorage.
const KEY_SLOT = 'interviewprep-ai-key';
const readKey = (): string => {
  try {
    return sessionStorage.getItem(KEY_SLOT) ?? '';
  } catch {
    return '';
  }
};
const writeKey = (key: string): void => {
  try {
    if (key) sessionStorage.setItem(KEY_SLOT, key);
    else sessionStorage.removeItem(KEY_SLOT);
  } catch {
    /* private mode: the key then lasts only until the page is reloaded */
  }
};

let sirCorecte = 0; // câte întrebări la rând au fost ținute minte (în sesiunea curentă)
const seedModules = import.meta.glob<Question[]>('../data/questions.*.json', { eager: true, import: 'default' });
const SEED: Question[] = Object.values(seedModules).flat();

interface AppState {
  customQuestions: Question[];
  progress: Record<string, QuestionProgress>;
  reviewLog: ReviewLogEntry[];
  settings: AppSettings;
  domain: DomainId;

  setDomain: (domain: DomainId) => void;
  allQuestions: () => Question[];
  progressOf: (id: string) => QuestionProgress;

  rate: (questionId: string, rating: Rating, mode: 'flashcard' | 'mock') => void;
  setNotes: (questionId: string, notes: string) => void;

  addQuestion: (q: Omit<Question, 'id' | 'custom'>) => Question;
  updateQuestion: (id: string, patch: Partial<Question>) => void;
  deleteQuestion: (id: string) => void;

  updateSettings: (patch: Partial<AppSettings>) => void;

  exportData: () => ExportedData;
  importData: (raw: unknown) => { ok: boolean; errors: string[] };
  resetAllProgress: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      customQuestions: [],
      progress: {},
      reviewLog: [],
      settings: { ...DEFAULT_SETTINGS, aiApiKey: readKey() },
      domain: DEFAULT_DOMAIN,

      setDomain: (domain) => set({ domain }),
      allQuestions: () => [...SEED, ...get().customQuestions],
      progressOf: (id) => get().progress[id] ?? EMPTY_PROGRESS,

      rate: (questionId, rating, mode) => {
        const prev = get().progressOf(questionId);
        const scheduling = review(prev.scheduling, rating, new Date());
        const entry: ReviewLogEntry = { questionId, rating, at: new Date().toISOString(), mode };
        set((s) => ({
          progress: { ...s.progress, [questionId]: { ...prev, scheduling } },
          reviewLog: [...s.reviewLog, entry],
        }));
        // statistici comune: „din nou” = nu ți-ai amintit răspunsul, restul = ți l-ai amintit
        const q = get().allQuestions().find((x) => x.id === questionId);
        sirCorecte = rating === 'again' ? 0 : sirCorecte + 1;
        if (sirCorecte > 0 && sirCorecte % 10 === 0) bucurie(); // 10 întrebări la rând ținute minte
        if (q) statRaspuns({ s: CATEGORY_LABELS[q.category] ?? q.category, ok: rating !== 'again', q: q.text, c: plainAnswer(q) });
      },

      setNotes: (questionId, notes) => {
        const prev = get().progressOf(questionId);
        set((s) => ({ progress: { ...s.progress, [questionId]: { ...prev, notes } } }));
      },

      addQuestion: (q) => {
        const newQuestion: Question = { ...q, id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, custom: true };
        set((s) => ({ customQuestions: [...s.customQuestions, newQuestion] }));
        return newQuestion;
      },

      updateQuestion: (id, patch) => {
        set((s) => ({
          customQuestions: s.customQuestions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
        }));
      },

      deleteQuestion: (id) => {
        set((s) => ({
          customQuestions: s.customQuestions.filter((q) => q.id !== id),
          progress: Object.fromEntries(Object.entries(s.progress).filter(([k]) => k !== id)),
        }));
      },

      updateSettings: (patch) => {
        if (patch.aiApiKey !== undefined) writeKey(patch.aiApiKey);
        set((s) => ({ settings: { ...s.settings, ...patch } }));
      },

      exportData: () => {
        const s = get();
        return buildExport(s.customQuestions, s.progress, s.reviewLog, s.settings);
      },

      importData: (raw) => {
        const result = validateImport(raw);
        if (!result.ok || !result.data) return { ok: false, errors: result.errors };
        const data = result.data;
        set((s) => ({
          customQuestions: data.customQuestions,
          progress: data.progress,
          reviewLog: data.reviewLog,
          settings: { ...data.settings, aiApiKey: s.settings.aiApiKey },
        }));
        return { ok: true, errors: [] };
      },

      resetAllProgress: () => set({ progress: {}, reviewLog: [] }),
    }),
    {
      name: 'interviewprep-store',
      partialize: (s) => ({ ...s, settings: { ...s.settings, aiApiKey: '' } }), // never written to localStorage
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        const customQuestions = (p.customQuestions ?? []).map((q) =>
          DOMAIN_OF_CATEGORY[q.category] ? q : { ...q, category: 'py-basics' },
        );
        // a key saved by an older version moves to the tab's session storage; the next write drops it from localStorage
        if (p.settings?.aiApiKey) {
          writeKey(p.settings.aiApiKey);
          queueMicrotask(() => useAppStore.setState({}));
        }
        const settings = {
          ...DEFAULT_SETTINGS,
          ...p.settings,
          aiApiKey: readKey(),
          mockTimerSeconds: clampTimerSeconds(p.settings?.mockTimerSeconds ?? DEFAULT_SETTINGS.mockTimerSeconds),
        };
        return { ...current, ...p, customQuestions, settings, domain: isDomainId(p.domain) ? p.domain : current.domain };
      },
    },
  ),
);

export { SEED as seedQuestions };

/**
 * Selecting `s.allQuestions` (a stable function reference) and calling it would
 * never re-render on data changes, since zustand only re-renders when the
 * *selected* value's reference changes. Select the actual data and recompute.
 */
export function useAllQuestions(): Question[] {
  const customQuestions = useAppStore((s) => s.customQuestions);
  const domain = useAppStore((s) => s.domain);
  return useMemo(
    () => [...SEED, ...customQuestions].filter((q) => DOMAIN_OF_CATEGORY[q.category] === domain),
    [customQuestions, domain],
  );
}

export function useDomain() {
  const domain = useAppStore((s) => s.domain);
  return DOMAIN_BY_ID.get(domain)!;
}
