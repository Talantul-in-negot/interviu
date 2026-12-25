import { describe, expect, it } from 'vitest';
import type { Question } from '../data/types';
import { loadAllBanks, loadedQuestions } from '../data/banks';
import { plainAnswer, quizSets } from './robotQuiz';

await loadAllBanks();
const questions = loadedQuestions();

describe('robot quiz', () => {
  it('has one set per category, with every question once', () => {
    const sets = quizSets(questions, () => document.createElement('div'));
    expect(sets.length).toBe(new Set(questions.map((q) => q.category)).size);
    expect(sets.flatMap((s) => s.intrebari()).length).toBe(questions.length);
    for (const s of sets) {
      expect(s.nume).toBeTruthy();
      expect(s.reguli().length, s.nume).toBeGreaterThan(0);
      s.reguli().forEach((r) => expect(r.text.length).toBeLessThanOrEqual(321));
    }
  });
  it('shows the whole model answer only when asked', () => {
    const shown: string[] = [];
    const q = { id: 'x', text: 'Ce este JPA?', category: 'sql', difficulty: 'easy', tags: [], answerMd: '**JPA** este `API`.' } as unknown as Question;
    const [card] = quizSets([q], (md) => { shown.push(md); return document.createElement('div'); })[0]!.intrebari();
    expect(shown).toEqual([]);
    card!.arata();
    expect(shown).toEqual([q.answerMd]);
    expect(card!.a).toBe(plainAnswer(q));
  });
});
