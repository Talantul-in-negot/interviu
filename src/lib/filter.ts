import type { Category, Difficulty, Question } from '../data/types';
import type { QuestionProgress } from '../data/progress';
import { EMPTY_PROGRESS } from '../data/progress';
import { statusOf, type CardStatus } from './scheduler';

export interface QuestionFilters {
  category?: Category | 'all';
  difficulty?: Difficulty | 'all';
  tag?: string | 'all';
  text?: string;
  status?: CardStatus | 'all';
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function filterQuestions(
  questions: Question[],
  filters: QuestionFilters,
  progressOf: (id: string) => QuestionProgress = () => EMPTY_PROGRESS,
  now: Date = new Date(),
): Question[] {
  const text = filters.text ? normalize(filters.text) : '';

  return questions.filter((q) => {
    if (filters.category && filters.category !== 'all' && q.category !== filters.category) {
      return false;
    }
    if (filters.difficulty && filters.difficulty !== 'all' && q.difficulty !== filters.difficulty) {
      return false;
    }
    if (filters.tag && filters.tag !== 'all' && !q.tags.includes(filters.tag)) {
      return false;
    }
    if (filters.status && filters.status !== 'all') {
      const status = statusOf(progressOf(q.id).scheduling, now);
      if (status !== filters.status) return false;
    }
    if (text) {
      const haystack = normalize(`${q.text} ${q.tags.join(' ')} ${q.answerMd}`);
      if (!haystack.includes(text)) return false;
    }
    return true;
  });
}

export function allTags(questions: Question[]): string[] {
  const set = new Set<string>();
  questions.forEach((q) => q.tags.forEach((t) => set.add(t)));
  return Array.from(set).sort();
}
