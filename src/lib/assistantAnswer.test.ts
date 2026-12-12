import { describe, expect, it } from 'vitest';
import { cut, cutMarkdown, pickSuggestions } from './assistantAnswer';
import type { Question } from '../data/types';

const q = (id: string, text: string) => ({ id, text }) as Question;

describe('cut', () => {
  it('lasă textul scurt neschimbat și taie la un cuvânt întreg', () => {
    expect(cut('scurt', 60)).toBe('scurt');
    expect(cut('unu doi trei patru', 10)).toBe('unu doi…');
  });
});

describe('cutMarkdown', () => {
  it('nu lasă un bloc de cod neînchis', () => {
    const md = 'Exemplu:\n```java\nclass A {}\nclass B {}\n```\nfinal';
    const out = cutMarkdown(md, 30);
    expect((out.match(/```/g) ?? []).length % 2).toBe(0);
    expect(out.endsWith('…')).toBe(true);
  });
  it('păstrează blocul de cod dacă încape întreg', () => {
    const md = 'a\n```\nx\n```\nb';
    expect(cutMarkdown(md, 100)).toBe(md);
  });
});

describe('pickSuggestions', () => {
  const all = ['a', 'b', 'c', 'd', 'e'].map((t) => q(t, `Întrebarea ${t}`));
  it('două întrebări din aplicație și două despre aplicație', () => {
    const s = pickSuggestions(all);
    expect(s).toHaveLength(4);
    expect(s.slice(2)).toEqual(['Cum învăț cu aplicația?', 'Cum văd ce am învățat?']);
    expect(new Set(s.slice(0, 2)).size).toBe(2);
    s.slice(0, 2).forEach((x) => expect(all.map((a) => a.text)).toContain(x));
  });
  it('merge și cu foarte puține întrebări', () => {
    expect(pickSuggestions([])).toHaveLength(2);
    expect(pickSuggestions([q('x', 'Doar una')])).toHaveLength(3);
  });
  it('este determinist cu un generator dat', () => {
    expect(pickSuggestions(all, () => 0)).toEqual(pickSuggestions(all, () => 0));
  });
});
