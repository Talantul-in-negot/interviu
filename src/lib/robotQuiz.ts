import { CATEGORY_LABELS, type Question } from '../data/types';
import { cutMarkdown, followUp } from './assistantAnswer';

/**
 * Întrebările pe care le pune robotul („Întreabă-mă tu”, planul pentru test): cele din aplicație, câte un set pe categorie.
 * Răspunsul e deschis, deci omul îl spune, vede răspunsul model și notează singur dacă l-a știut (type 'card', shared/exercitii.v1.js).
 */
export interface QuizQuestion {
  type: 'card';
  q: string;
  a: string;
  arata: () => Node;
  /** secțiunea din statistici, aceeași ca la flashcarduri */
  sec: string;
}
export interface QuizSet {
  categorie: string;
  nume: string;
  intrebari: () => QuizQuestion[];
  reguli: () => { titlu: string; text: string }[];
}

/** Răspunsul fără semnele de markdown, așa cum se păstrează în statistici (același text la flashcarduri și la robot). */
export const plainAnswer = (q: Question) => q.answerMd.replace(/[#*`>_-]+/g, ' ');

const RULES = 5;
const RULE_LENGTH = 320;

export function quizSets(questions: readonly Question[], show: (markdown: string) => Node): QuizSet[] {
  const byCategory = new Map<string, Question[]>();
  for (const q of questions) byCategory.set(q.category, [...(byCategory.get(q.category) ?? []), q]);
  return [...byCategory].map(([categorie, list]) => {
    const nume = CATEGORY_LABELS[categorie] ?? categorie;
    return {
      categorie,
      nume,
      intrebari: () => list.map((q) => ({ type: 'card' as const, q: q.text, a: plainAnswer(q), arata: () => show(q.answerMd), sec: nume })),
      reguli: () => list.slice(0, RULES).map((q) => ({ titlu: q.text, text: cutMarkdown(followUp(q.answerMd, RULE_LENGTH).text, RULE_LENGTH) })).filter((r) => r.text),
    };
  });
}
