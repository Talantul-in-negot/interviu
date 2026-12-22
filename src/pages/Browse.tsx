import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppStore, useAllQuestions, useDomain } from '../store/useAppStore';
import { filterQuestions, allTags, type QuestionFilters } from '../lib/filter';
import { statusOf, type CardStatus } from '../lib/scheduler';
import type { Category, Difficulty } from '../data/types';
import { CategoryBadge, CategoryOptions, DifficultyBadge, Card, EmptyState } from '../components/Shared';
import { MarkdownAnswer } from '../components/MarkdownAnswer';

const STATUS_LABEL: Record<CardStatus, string> = {
  new: 'Nou',
  due: 'De revizuit',
  learning: 'În învățare',
  mastered: 'Stăpânit',
};

export function Browse() {
  const allQuestions = useAllQuestions();
  const domain = useDomain();
  const progressOf = useAppStore((s) => s.progressOf);
  const [filters, setFilters] = useState<QuestionFilters>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});

  const tags = useMemo(() => allTags(allQuestions), [allQuestions]);
  const results = useMemo(
    () => filterQuestions(allQuestions, filters, progressOf),
    [allQuestions, filters, progressOf],
  );

  useEffect(() => {
    const focus = searchParams.get('focus');
    if (!focus) return;
    setFilters({});
    setOpenId(focus);
    setHighlightId(focus);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  // Kept apart from the effect above: clearing the URL parameter re-runs that one, which would cancel these timers.
  useEffect(() => {
    if (!highlightId) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrollTimer = setTimeout(() => {
      itemRefs.current[highlightId]?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }, 80);
    const clearTimer = setTimeout(() => setHighlightId(null), 1600);
    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [highlightId]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Caută întrebări</h1>

      <Card className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Caută text..."
          aria-label="Caută text în întrebări și răspunsuri"
          className="focus-ring min-w-[180px] flex-1 rounded-lg border border-mint-300 bg-white px-3 py-2 text-sm dark:border-mint-700 dark:bg-mint-950"
          value={filters.text ?? ''}
          onChange={(e) => setFilters((f) => ({ ...f, text: e.target.value }))}
        />
        <select
          aria-label="Filtrează după categorie"
          className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 text-sm dark:border-mint-700 dark:bg-mint-950"
          value={filters.category ?? 'all'}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value as Category | 'all' }))}
        >
          <option value="all">Toate categoriile</option>
          <CategoryOptions categories={domain.categories} />
        </select>
        <select
          aria-label="Filtrează după dificultate"
          className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 text-sm dark:border-mint-700 dark:bg-mint-950"
          value={filters.difficulty ?? 'all'}
          onChange={(e) => setFilters((f) => ({ ...f, difficulty: e.target.value as Difficulty | 'all' }))}
        >
          <option value="all">Orice dificultate</option>
          <option value="easy">Ușor</option>
          <option value="medium">Mediu</option>
          <option value="hard">Dificil</option>
        </select>
        <select
          aria-label="Filtrează după tag"
          className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 text-sm dark:border-mint-700 dark:bg-mint-950"
          value={filters.tag ?? 'all'}
          onChange={(e) => setFilters((f) => ({ ...f, tag: e.target.value }))}
        >
          <option value="all">Orice tag</option>
          {tags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrează după stare"
          className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 text-sm dark:border-mint-700 dark:bg-mint-950"
          value={filters.status ?? 'all'}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value as CardStatus | 'all' }))}
        >
          <option value="all">Orice stare</option>
          <option value="new">Nou</option>
          <option value="due">De revizuit</option>
          <option value="learning">În învățare</option>
          <option value="mastered">Stăpânit</option>
        </select>
      </Card>

      <p className="text-sm text-mint-600 dark:text-mint-400">{results.length} rezultate</p>

      {results.length === 0 ? (
        <EmptyState
          title="Niciun rezultat"
          description="Încearcă alți termeni de căutare sau resetează filtrele."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((q) => {
            const status = statusOf(progressOf(q.id).scheduling);
            const open = openId === q.id;
            const highlighted = highlightId === q.id;
            return (
              <li key={q.id} ref={(el) => (itemRefs.current[q.id] = el)}>
                <Card className={highlighted ? 'animate-found ring-2 ring-mint-500' : ''}>
                  <button
                    type="button"
                    className="focus-ring flex w-full flex-col gap-2 text-left"
                    onClick={() => setOpenId(open ? null : q.id)}
                    aria-expanded={open}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryBadge category={q.category} />
                      <DifficultyBadge difficulty={q.difficulty} />
                      <span className="rounded-full bg-mint-50 px-2.5 py-0.5 text-xs text-mint-700 ring-1 ring-mint-200 dark:bg-mint-900 dark:text-mint-300 dark:ring-mint-700">
                        {STATUS_LABEL[status]}
                      </span>
                    </div>
                    <span className="font-medium">{q.text}</span>
                  </button>
                  {open && (
                    <div className="mt-3 border-t border-mint-200 pt-3 dark:border-mint-800">
                      <MarkdownAnswer markdown={q.answerMd} />
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
