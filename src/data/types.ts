import { DOMAINS } from './domains';

export type Difficulty = 'easy' | 'medium' | 'hard';

/** Category ids are defined per domain in `domains.ts`. */
export type Category = string;

export interface Question {
  id: string;
  text: string;
  category: Category;
  difficulty: Difficulty;
  tags: string[];
  answerMd: string;
  interviewerNote?: string;
  followUps?: string[];
  /** true for questions the user added themselves (vs. the seed bank) */
  custom?: boolean;
}

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  DOMAINS.flatMap((d) => d.categories.map((c) => [c.id, c.label])),
);

export const CATEGORIES: Category[] = Object.keys(CATEGORY_LABELS);
