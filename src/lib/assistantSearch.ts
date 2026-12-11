import type { Question } from '../data/types';
import { CATEGORY_LABELS } from '../data/types';

/**
 * Free-text search over the question bank, for the "Întreabă-mă" assistant.
 * Simplified port of helper.js's search(): normalize + stem + score by where
 * a token matched (question text > category/tags > answer body), with a
 * relaxed fallback pass when nothing matches strictly.
 */

export interface SearchHit {
  question: Question;
  score: number;
}

const SUFFIXES = ['ului', 'ilor', 'elor', 'ul', 'le', 'ii', 'ei', 'ea', 'a', 'e', 'i'];

const STOP = new Set(
  ('ce este e sunt care cum unde cand cat cate cati de da in la pe cu si sau un o ar al ale ai fi ' +
    'are am nu se mi imi spune spuneti arata explica explicatie despre mai ceva vreau vrei stiu ' +
    'numeste numesc inseamna ma poti poate pot fac face fie dintre intre pentru ca cine ceea ' +
    'acest aceasta intrebarea intrebare raspunsul raspuns').split(' '),
);

export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stem(word: string): string {
  for (const suf of SUFFIXES) {
    if (word.endsWith(suf) && word.length - suf.length >= 4) return word.slice(0, -suf.length);
  }
  return word;
}

export function tokenize(query: string): string[] {
  return normalizeText(query)
    .split(' ')
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map(stem);
}

const includesToken = (haystack: string, token: string) => (' ' + haystack).includes(' ' + token);

export function searchQuestions(questions: Question[], query: string): SearchHit[] {
  const toks = tokenize(query);
  if (!toks.length) return [];

  const indexed = questions.map((q) => ({
    question: q,
    term: normalizeText(q.text),
    meta: normalizeText(`${CATEGORY_LABELS[q.category]} ${q.tags.join(' ')}`),
    body: normalizeText(q.answerMd),
  }));

  const threshold = toks.length <= 2 ? toks.length : Math.ceil((toks.length * 2) / 3);

  const pass = (relaxed: boolean): SearchHit[] => {
    const hits: SearchHit[] = [];
    indexed.forEach((x) => {
      let matched = 0;
      let score = 0;
      toks.forEach((k) => {
        const inTerm = includesToken(x.term, k);
        const inMeta = includesToken(x.meta, k);
        const inBody = includesToken(x.body, k);
        if (inTerm || inMeta || inBody) matched++;
        score += (inTerm ? 4 : 0) + (inMeta ? 2 : 0) + (inBody ? 1 : 0);
      });
      const relaxedMatch = toks.some((k) => includesToken(x.term, k) || includesToken(x.meta, k));
      const passes = relaxed ? relaxedMatch : matched >= threshold && score > 0;
      if (!passes) return;
      if (matched === toks.length) score += 3;
      hits.push({ question: x.question, score });
    });
    return hits;
  };

  let hits = pass(false);
  if (!hits.length && toks.length > 1) hits = pass(true);
  hits.sort((a, b) => b.score - a.score);
  return hits;
}
