import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAllQuestions } from '../store/useAppStore';
import { searchQuestions, normalizeText, type SearchHit } from '../lib/assistantSearch';
import { FAQS, type FaqEntry } from '../lib/assistantFaq';
import { CategoryBadge, DifficultyBadge } from './Shared';
import { MarkdownAnswer } from './MarkdownAnswer';
import type { Question } from '../data/types';

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);

/** Like `cut`, but never leaves an unterminated ``` code fence in the result. */
function cutMarkdown(s: string, n: number): string {
  if (s.length <= n) return s;
  let truncated = s.slice(0, n).replace(/\s+\S*$/, '');
  const fenceCount = (truncated.match(/```/g) ?? []).length;
  if (fenceCount % 2 === 1) {
    truncated = truncated.slice(0, truncated.lastIndexOf('```'));
  }
  return truncated.trimEnd() + '…';
}

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

interface Chip {
  key: string;
  label: string;
}

function pickChips(allQuestions: Question[]): Chip[] {
  const picks = shuffled(allQuestions).slice(0, 2);
  return [
    ...picks.map((q) => ({ key: q.id, label: cut(q.text, 60) })),
    { key: 'faq-learn', label: 'Cum învăț cu aplicația?' },
    { key: 'faq-progress', label: 'Cum văd ce am învățat?' },
  ];
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AskAssistant({ open, onClose }: Props) {
  const allQuestions = useAllQuestions();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [faq, setFaq] = useState<FaqEntry | null>(null);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [asked, setAsked] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const chips = useMemo(() => pickChips(allQuestions), [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setFaq(null);
    setHits([]);
    setAsked(false);
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setQuery(text);
    setAsked(true);
    const matchedFaq = FAQS.find((f) => f.pattern.test(normalizeText(text))) ?? null;
    setFaq(matchedFaq);
    setHits(searchQuestions(allQuestions, text));
  };

  const goToQuestion = (id: string) => {
    onClose();
    navigate(`/browse?focus=${encodeURIComponent(id)}`);
  };

  const topHit = hits[0];
  const moreHits = topHit
    ? hits.filter((h, i) => i > 0 && h.score >= topHit.score * 0.6).slice(0, 3)
    : [];
  const nothingFound = asked && !faq && hits.length === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 p-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Întreabă asistentul"
        className="flex max-h-[80vh] w-full max-w-lg flex-col gap-4 rounded-2xl border border-mint-200 bg-white p-5 shadow-xl dark:border-mint-800 dark:bg-mint-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h2 className="text-lg font-bold">Întreabă-mă</h2>
            <p className="text-sm text-mint-600 dark:text-mint-400">
              Răspund din cele {allQuestions.length} întrebări din aplicație și te duc la locul lor.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Închide"
            className="focus-ring rounded-full px-2 text-xl leading-none text-mint-500 hover:text-mint-800 dark:text-mint-400 dark:hover:text-mint-100"
          >
            ×
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => ask(c.label)}
              className="focus-ring rounded-full border border-mint-300 bg-mint-50 px-3 py-1 text-xs text-mint-800 hover:bg-mint-100 dark:border-mint-700 dark:bg-mint-900 dark:text-mint-100 dark:hover:bg-mint-800"
            >
              {c.label}
            </button>
          ))}
        </div>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            ask(query);
          }}
        >
          <input
            ref={inputRef}
            type="text"
            maxLength={120}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Scrie întrebarea ta (ex: ce este un Singleton?)"
            aria-label="Întrebarea ta"
            className="focus-ring min-w-0 flex-1 rounded-lg border border-mint-300 bg-white px-3 py-2 text-sm dark:border-mint-700 dark:bg-mint-900"
          />
          <button
            type="submit"
            className="focus-ring shrink-0 rounded-full bg-mint-600 px-4 py-2 text-sm font-semibold text-white hover:bg-mint-700"
          >
            Întreabă
          </button>
        </form>

        <div aria-live="polite" className="flex flex-col gap-3 overflow-y-auto">
          {faq && (
            <div className="rounded-xl bg-mint-50 p-4 dark:bg-mint-900">
              <p className="font-semibold">{faq.question}</p>
              <p className="mt-1 text-sm text-mint-800 dark:text-mint-100">{faq.answer}</p>
              {faq.goPath && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(faq.goPath!);
                  }}
                  className="focus-ring mt-2 rounded-full bg-mint-600 px-3 py-1 text-sm font-semibold text-white hover:bg-mint-700"
                >
                  {faq.goLabel}
                </button>
              )}
            </div>
          )}

          {topHit && (
            <div className="rounded-xl border border-mint-200 p-4 dark:border-mint-800">
              {!faq && <p className="mb-2 text-sm text-mint-600 dark:text-mint-400">Am găsit asta:</p>}
              <div className="mb-2 flex flex-wrap gap-2">
                <CategoryBadge category={topHit.question.category} />
                <DifficultyBadge difficulty={topHit.question.difficulty} />
              </div>
              <p className="font-semibold">{topHit.question.text}</p>
              <div className="mt-1 text-sm">
                <MarkdownAnswer markdown={cutMarkdown(topHit.question.answerMd, 320)} />
              </div>
              <button
                type="button"
                onClick={() => goToQuestion(topHit.question.id)}
                className="focus-ring mt-2 rounded-full bg-mint-600 px-3 py-1 text-sm font-semibold text-white hover:bg-mint-700"
              >
                📍 Du-mă la răspuns
              </button>
            </div>
          )}

          {moreHits.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-mint-500 dark:text-mint-400">Vezi și:</p>
              {moreHits.map((h) => (
                <button
                  key={h.question.id}
                  type="button"
                  onClick={() => goToQuestion(h.question.id)}
                  className="focus-ring rounded-lg border border-mint-200 px-3 py-2 text-left text-sm hover:bg-mint-50 dark:border-mint-800 dark:hover:bg-mint-900"
                >
                  {h.question.text}
                </button>
              ))}
            </div>
          )}

          {nothingFound && (
            <div className="rounded-xl border border-mint-200 p-4 dark:border-mint-800">
              <p className="font-semibold">Nu am găsit un răspuns.</p>
              <p className="mt-1 text-sm text-mint-600 dark:text-mint-400">
                Încearcă un singur termen, de exemplu „Singleton”, „JPA” sau „SOLID”. Sau caută direct.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/browse');
                }}
                className="focus-ring mt-2 rounded-full border border-mint-400 px-3 py-1 text-sm font-semibold text-mint-800 hover:bg-mint-100 dark:border-mint-600 dark:text-mint-100 dark:hover:bg-mint-800"
              >
                🔎 Deschide Caută
              </button>
            </div>
          )}
        </div>

        <p className="text-xs text-mint-400 dark:text-mint-500">
          Răspunsurile vin din întrebările din aplicație. Nu e inteligență artificială.
        </p>
      </div>
    </div>
  );
}
