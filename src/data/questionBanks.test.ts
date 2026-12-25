import { describe, expect, it } from 'vitest';
import { bankOf, loadAllBanks, loadedQuestions } from './banks';
import { DOMAINS, DOMAIN_OF_CATEGORY } from './domains';

await loadAllBanks();
const seedQuestions = loadedQuestions();

describe('seed question banks', () => {
  it('has unique ids', () => {
    const ids = seedQuestions.map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('only uses categories that belong to a domain', () => {
    const unknown = seedQuestions.filter((q) => !DOMAIN_OF_CATEGORY[q.category]).map((q) => `${q.id}:${q.category}`);
    expect(unknown).toEqual([]);
  });

  it('keeps in each file only the questions of its domain, since a domain loads only its own file', () => {
    for (const d of DOMAINS) for (const q of bankOf(d.id)!) expect(DOMAIN_OF_CATEGORY[q.category], q.id).toBe(d.id);
  });

  it('has complete, valid fields', () => {
    for (const q of seedQuestions) {
      expect(['easy', 'medium', 'hard'], q.id).toContain(q.difficulty);
      expect(q.text.length, q.id).toBeGreaterThan(10);
      expect(q.answerMd.length, q.id).toBeGreaterThan(30);
      expect(Array.isArray(q.tags), q.id).toBe(true);
    }
  });

  it('gives every domain questions at every difficulty', () => {
    for (const d of DOMAINS) {
      const qs = seedQuestions.filter((q) => DOMAIN_OF_CATEGORY[q.category] === d.id);
      expect(qs.length, d.id).toBeGreaterThan(0);
      for (const diff of ['easy', 'medium', 'hard']) {
        expect(qs.some((q) => q.difficulty === diff), `${d.id}/${diff}`).toBe(true);
      }
    }
  });

  it('keeps the categories of a group next to each other, so each group shows under one heading', () => {
    for (const d of DOMAINS) {
      const seen = new Set<string>();
      let previous: string | undefined;
      for (const c of d.categories) {
        if (c.group !== previous && c.group) {
          expect(seen.has(c.group), `${d.id}: group "${c.group}" is split`).toBe(false);
          seen.add(c.group);
        }
        previous = c.group;
      }
    }
  });
});
