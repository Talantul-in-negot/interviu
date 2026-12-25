import type { Question } from './types';
import type { DomainId } from './domains';
import { DOMAINS } from './domains';

/**
 * The question banks, one file per domain (questions.<domain>.json), each downloaded only when needed.
 * They live here and not in the store, because the store is written to localStorage as a whole.
 */
const files = import.meta.glob<Question[]>('./questions.*.json', { import: 'default' });
const loaded = new Map<DomainId, Question[]>();
const pending = new Map<DomainId, Promise<void>>();

export const bankOf = (domain: DomainId): Question[] | undefined => loaded.get(domain);
export const loadedQuestions = (): Question[] => [...loaded.values()].flat();

export function loadBank(domain: DomainId): Promise<void> {
  if (loaded.has(domain)) return Promise.resolve();
  let p = pending.get(domain);
  if (!p) {
    p = files[`./questions.${domain}.json`]!()
      .then((questions) => void loaded.set(domain, questions))
      .finally(() => pending.delete(domain));
    pending.set(domain, p);
  }
  return p;
}

export async function loadAllBanks(): Promise<void> {
  for (const d of DOMAINS) await loadBank(d.id);
}
