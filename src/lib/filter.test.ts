import { describe, it, expect } from 'vitest';
import { filterQuestions, allTags } from './filter';
import type { Question } from '../data/types';

const Q: Question[] = [
  {
    id: '1',
    text: 'What is encapsulation?',
    category: 'oop',
    difficulty: 'easy',
    tags: ['oop', 'basics'],
    answerMd: 'Hiding internal details.',
  },
  {
    id: '2',
    text: 'Explain SOLID principles',
    category: 'clean-code-solid',
    difficulty: 'hard',
    tags: ['solid'],
    answerMd: 'Five design principles.',
  },
  {
    id: '3',
    text: 'What is a HashMap?',
    category: 'collections',
    difficulty: 'medium',
    tags: ['collections', 'oop'],
    answerMd: 'A key-value structure.',
  },
];

describe('filterQuestions', () => {
  it('returns everything with no filters', () => {
    expect(filterQuestions(Q, {})).toHaveLength(3);
  });

  it('filters by category', () => {
    const result = filterQuestions(Q, { category: 'oop' });
    expect(result.map((q) => q.id)).toEqual(['1']);
  });

  it('filters by difficulty', () => {
    const result = filterQuestions(Q, { difficulty: 'hard' });
    expect(result.map((q) => q.id)).toEqual(['2']);
  });

  it('filters by tag', () => {
    const result = filterQuestions(Q, { tag: 'oop' });
    expect(result.map((q) => q.id).sort()).toEqual(['1', '3']);
  });

  it('does a case/diacritic-insensitive text search across question and answer', () => {
    const result = filterQuestions(Q, { text: 'HASHMAP' });
    expect(result.map((q) => q.id)).toEqual(['3']);
  });

  it('combines filters with AND semantics', () => {
    const result = filterQuestions(Q, { category: 'collections', difficulty: 'hard' });
    expect(result).toHaveLength(0);
  });

  it('collects the sorted set of unique tags', () => {
    expect(allTags(Q)).toEqual(['basics', 'collections', 'oop', 'solid']);
  });
});
