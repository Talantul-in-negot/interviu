import { afterEach, describe, expect, it } from 'vitest';
import { normalizeText, searchQuestions } from './assistantSearch';
import type { Question } from '../data/types';

/* Algoritmul căutării e testat în shared (tests/cautare.test.js), unde stă motorul comun.
   Aici verificăm adaptorul: ce câmpuri primește motorul și cum se întorc rezultatele. */

const Q = (over: Partial<Question>): Question => ({
  id: 'q1',
  text: 'Ce este un design pattern Singleton?',
  category: 'design-patterns',
  difficulty: 'medium',
  tags: ['singleton', 'creational'],
  answerMd: 'Singleton garantează o singură instanță a unei clase.',
  ...over,
});

type Item = { q: Question; term: string; lt: string; text: string };
const g = globalThis as { Robotel?: unknown };
afterEach(() => {
  delete g.Robotel;
});

describe('searchQuestions', () => {
  it('gives the engine the question text, category + tags and answer, normalized', () => {
    let seen: Item[] = [];
    let stop = new Set<string>();
    g.Robotel = {
      norm: (s: string) => s.toLowerCase(),
      stop: new Set(['ce']),
      cauta: (items: Item[], _q: string, o: { stop: Set<string> }) => {
        seen = items;
        stop = o.stop;
        return { hits: [] };
      },
    };
    searchQuestions([Q({})], 'singleton');
    expect(seen[0].term).toBe('ce este un design pattern singleton?');
    expect(seen[0].lt).toContain('singleton creational');
    expect(seen[0].text).toContain('o singură instanță');
    expect(stop.has('ce')).toBe(true);
    expect(stop.has('raspuns')).toBe(true);
  });

  it('maps the engine hits back to questions, best first', () => {
    const a = Q({ id: 'a' });
    const b = Q({ id: 'b' });
    g.Robotel = {
      norm: (s: string) => s,
      stop: new Set(),
      cauta: (items: Item[]) => ({ hits: [{ ...items[1], sc: 7 }, { ...items[0], sc: 3 }] }),
    };
    const hits = searchQuestions([a, b], 'x');
    expect(hits.map((h) => [h.question.id, h.score])).toEqual([
      ['b', 7],
      ['a', 3],
    ]);
  });

  it('returns nothing when the shared engine did not load', () => {
    expect(searchQuestions([Q({})], 'singleton')).toEqual([]);
  });
});

describe('normalizeText', () => {
  it('works without the engine too (for the FAQ)', () => {
    expect(normalizeText('Ce înseamnă Ștefan?')).toBe('ce inseamna stefan');
  });
});
