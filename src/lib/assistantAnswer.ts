import type { Question } from '../data/types';

/** Tăiere la un cuvânt întreg, cu „…” la sfârșit. */
export const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);

/** Ca `cut`, dar nu lasă niciodată un bloc de cod ``` neînchis. */
export function cutMarkdown(s: string, n: number): string {
  if (s.length <= n) return s;
  let truncated = s.slice(0, n).replace(/\s+\S*$/, '');
  const fenceCount = (truncated.match(/```/g) ?? []).length;
  if (fenceCount % 2 === 1) truncated = truncated.slice(0, truncated.lastIndexOf('```'));
  return truncated.trimEnd() + '…';
}

/** Sugestiile din fereastra robotului: două întrebări la întâmplare din aplicație și două despre aplicație. */
export function pickSuggestions(questions: Question[], random: () => number = Math.random): string[] {
  const pool = [...questions];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return [...pool.slice(0, 2).map((q) => cut(q.text, 60)), 'Cum învăț cu aplicația?', 'Cum văd ce am învățat?'];
}
