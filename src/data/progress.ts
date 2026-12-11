import type { SchedulingState } from '../lib/scheduler';
import { INITIAL_SCHEDULING_STATE } from '../lib/scheduler';

export interface ReviewLogEntry {
  questionId: string;
  rating: 'again' | 'hard' | 'good' | 'easy';
  at: string; // ISO date
  mode: 'flashcard' | 'mock';
}

export interface QuestionProgress {
  scheduling: SchedulingState;
  notes: string;
}

export const EMPTY_PROGRESS: QuestionProgress = {
  scheduling: INITIAL_SCHEDULING_STATE,
  notes: '',
};

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  aiFeedbackEnabled: boolean;
  aiApiKey: string;
  aiProvider: 'anthropic' | 'openai';
  mockQuestionCount: 5 | 10 | 20;
  mockTimerSeconds: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  aiFeedbackEnabled: false,
  aiApiKey: '',
  aiProvider: 'anthropic',
  mockQuestionCount: 10,
  mockTimerSeconds: 120,
};
