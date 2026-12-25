import { useEffect, useState, type ReactNode } from 'react';
import { bankOf, loadBank } from '../data/banks';
import type { DomainId } from '../data/domains';
import { LoadError } from './LoadError';

/** Shows the page once the questions of the domain are here. Give it `key={domain}`, so each domain starts fresh. */
export function QuestionsGate({ domain, children }: { domain: DomainId; children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(bankOf(domain) ? 'ready' : 'loading');

  useEffect(() => {
    let cancelled = false;
    loadBank(domain).then(
      () => !cancelled && setState('ready'),
      () => !cancelled && setState('error'),
    );
    return () => {
      cancelled = true;
    };
  }, [domain]);

  if (state === 'ready') return children;
  if (state === 'loading') return <p role="status" className="py-10 text-center">Se încarcă întrebările…</p>;
  return <LoadError />;
}
