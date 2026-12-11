import { describe, expect, it } from 'vitest';
import { FAQS } from './assistantFaq';
import { normalizeText } from './assistantSearch';

function matchFaq(query: string) {
  return FAQS.find((f) => f.pattern.test(normalizeText(query)));
}

describe('FAQS matching order', () => {
  it('matches export/import, not the generic progress one, for "cum imi salvez progresul"', () => {
    expect(matchFaq('cum imi salvez progresul')?.goPath).toBe('/settings');
  });

  it('still matches the dashboard FAQ when the user asks to see progress', () => {
    expect(matchFaq('cum vad progresul meu')?.goPath).toBe('/dashboard');
  });

  it('matches the study FAQ for a generic "how do I learn" question', () => {
    expect(matchFaq('cum invat cu aplicatia')?.goPath).toBe('/flashcards');
  });
});
