import type { Question } from '../data/types';
import { CATEGORY_LABELS } from '../data/types';

/**
 * Căutarea pentru asistentul „Întreabă-mă”: motorul comun shared/robotel.v2.js (`window.Robotel`),
 * același ca în ro, romana, matematica, engleza și citim-impreuna. index.html îl încarcă înaintea
 * aplicației. Motorul compară după rădăcina cuvintelor, corectează o greșeală de scriere și dă scor
 * după locul potrivirii: textul întrebării 4, categoria și etichetele 2, răspunsul 1.
 * Algoritmul și testele lui stau în shared (tests/cautare.test.js); aici doar adaptorul.
 */

export interface SearchHit {
  question: Question;
  score: number;
}

interface Notiune {
  q: Question;
  term: string;
  lt: string;
  text: string;
}

interface Motor {
  norm(s: string): string;
  stop: Set<string>;
  cauta(items: Notiune[], query: string, o?: { stop?: Set<string> }): { hits: (Notiune & { sc: number })[] };
}

const motor = (): Motor | undefined => (globalThis as { Robotel?: Motor }).Robotel;

// cuvinte care apar în aproape orice întrebare de aici și nu ajută la căutare
const STOP_INTERVIU = ['intrebare', 'intrebarea', 'raspuns', 'raspunsul'];

export function normalizeText(s: string): string {
  const m = motor();
  if (m) return m.norm(s);
  // fără motor (scriptul nu s-a încărcat) întrebările frecvente tot se potrivesc
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// aceeași listă de noțiuni pentru aceeași bancă de întrebări: motorul își ține vocabularul după ea
const INDEX = new WeakMap<Question[], Notiune[]>();
function notiuni(m: Motor, questions: Question[]): Notiune[] {
  let items = INDEX.get(questions);
  if (!items) {
    items = questions.map((q) => ({
      q,
      term: m.norm(q.text),
      lt: m.norm(`${CATEGORY_LABELS[q.category]} ${q.tags.join(' ')}`),
      text: m.norm(q.answerMd),
    }));
    INDEX.set(questions, items);
  }
  return items;
}

export function searchQuestions(questions: Question[], query: string): SearchHit[] {
  const m = motor();
  if (!m) return [];
  const stop = new Set([...m.stop, ...STOP_INTERVIU]);
  return m.cauta(notiuni(m, questions), query, { stop }).hits.map((h) => ({ question: h.q, score: h.sc }));
}
