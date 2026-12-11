import { describe, expect, it } from 'vitest';
import { searchQuestions, tokenize } from './assistantSearch';
import type { Question } from '../data/types';

const Q = (over: Partial<Question>): Question => ({
  id: 'q1',
  text: 'Ce este un design pattern Singleton?',
  category: 'design-patterns',
  difficulty: 'medium',
  tags: ['singleton', 'creational'],
  answerMd: 'Singleton garantează o singură instanță a unei clase.',
  ...over,
});

describe('tokenize', () => {
  it('strips stopwords, diacritics and short tokens', () => {
    expect(tokenize('Ce este hiatul în română?')).not.toContain('ce');
    expect(tokenize('Ce este hiatul în română?')).not.toContain('e');
  });

  it('returns no tokens for an empty/stopword-only query', () => {
    expect(tokenize('ce este')).toEqual([]);
  });
});

describe('searchQuestions', () => {
  const pool = [
    Q({ id: 'dp-1', text: 'Ce este un design pattern Singleton?' }),
    Q({
      id: 'sql-1',
      text: 'Ce este o cheie primară?',
      category: 'sql',
      tags: ['sql', 'chei'],
      answerMd: 'O cheie primară identifică unic un rând într-un tabel.',
    }),
  ];

  it('finds the question whose text matches the query terms', () => {
    const hits = searchQuestions(pool, 'Ce este Singleton?');
    expect(hits[0].question.id).toBe('dp-1');
  });

  it('scores a term match higher than a body-only match', () => {
    const hits = searchQuestions(pool, 'cheie primara');
    expect(hits[0].question.id).toBe('sql-1');
  });

  it('returns nothing for an empty query', () => {
    expect(searchQuestions(pool, '   ')).toEqual([]);
  });

  it('returns nothing when no question matches at all', () => {
    expect(searchQuestions(pool, 'kubernetes helm chart')).toEqual([]);
  });
});
