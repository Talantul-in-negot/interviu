import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppStore, useAllQuestions } from '../store/useAppStore';
import { isDue, type Rating } from '../lib/scheduler';
import { MarkdownAnswer } from '../components/MarkdownAnswer';
import { CategoryBadge, DifficultyBadge, Card, EmptyState, PrimaryButton, SecondaryButton } from '../components/Shared';
import { RobotMascot, type RobotMood } from '../components/RobotMascot';
import { useAssistantUi } from '../store/useAssistantUi';
import type { Category } from '../data/types';
import { CATEGORIES, CATEGORY_LABELS } from '../data/types';

const RATING_KEYS: Record<string, Rating> = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };

const RATING_BUTTONS: { rating: Rating; label: string; key: string; style: string }[] = [
  { rating: 'again', label: 'Din nou', key: '1', style: 'bg-rose-600 hover:bg-rose-700' },
  { rating: 'hard', label: 'Greu', key: '2', style: 'bg-amber-600 hover:bg-amber-700' },
  { rating: 'good', label: 'Bine', key: '3', style: 'bg-mint-600 hover:bg-mint-700' },
  { rating: 'easy', label: 'Ușor', key: '4', style: 'bg-sky-600 hover:bg-sky-700' },
];

export function Flashcards() {
  const allQuestions = useAllQuestions();
  const progressOf = useAppStore((s) => s.progressOf);
  const rate = useAppStore((s) => s.rate);
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [revealed, setRevealed] = useState(false);
  const [mood, setMood] = useState<RobotMood>('ok');
  const [moodKey, setMoodKey] = useState(0);
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const cardRef = useRef<HTMLDivElement>(null);
  const openAssistant = useAssistantUi((s) => s.openAssistant);
  const assistantOpen = useAssistantUi((s) => s.open);

  const queue = useMemo(() => {
    const now = new Date();
    const due = allQuestions.filter(
      (q) => (category === 'all' || q.category === category) && isDue(progressOf(q.id).scheduling, now),
    );
    // Cards skipped (not rated) this session go to the back of the queue instead of disappearing.
    const rest = due.filter((q) => !skipped.has(q.id));
    const back = due.filter((q) => skipped.has(q.id));
    return [...rest, ...back];
  }, [allQuestions, progressOf, category, skipped]);

  const current = queue[0];

  const handleRate = (rating: Rating) => {
    if (!current) return;
    rate(current.id, rating, 'flashcard');
    setMood(rating === 'again' ? 'worry' : rating === 'easy' ? 'happy' : 'ok');
    setMoodKey((k) => k + 1);
    setRevealed(false);
  };

  const handleSkip = () => {
    if (!current) return;
    setSkipped((s) => new Set(s).add(current.id));
    setRevealed(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (assistantOpen) return;
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setRevealed((r) => !r);
      } else if (revealed && RATING_KEYS[e.key]) {
        handleRate(RATING_KEYS[e.key]);
      } else if (e.key.toLowerCase() === 'n') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, current, assistantOpen]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold">Flashcard-uri</h1>
        <label className="ml-auto flex items-center gap-2 text-sm">
          Categorie
          <select
            className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-1 dark:border-mint-700 dark:bg-mint-950"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as Category | 'all');
              setRevealed(false);
              setSkipped(new Set());
            }}
          >
            <option value="all">Toate</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!current ? (
        <EmptyState
          title="Nimic de revizuit acum"
          description="Toate întrebările din această categorie sunt la zi. Revino mai târziu sau începe un interviu simulat."
        />
      ) : (
        <div ref={cardRef}>
          <Card className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <CategoryBadge category={current.category} />
                <DifficultyBadge difficulty={current.difficulty} />
              </div>
              <RobotMascot
                size={64}
                mood={mood}
                moodKey={moodKey}
                lookAtRef={cardRef}
                glanceKey={current.id}
                onClick={openAssistant}
              />
            </div>

            <p className="text-lg font-semibold">{current.text}</p>

            {!revealed ? (
              <div className="flex flex-wrap gap-2">
                <PrimaryButton onClick={() => setRevealed(true)} autoFocus>
                  Arată răspunsul <span className="hidden sm:inline">(Space)</span>
                </PrimaryButton>
                {queue.length > 1 && (
                  <SecondaryButton onClick={handleSkip}>
                    Sari <span className="hidden sm:inline">(N)</span>
                  </SecondaryButton>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <MarkdownAnswer markdown={current.answerMd} />
                {current.interviewerNote && (
                  <p className="rounded-lg bg-mint-100 p-3 text-sm italic text-mint-800 dark:bg-mint-900 dark:text-mint-200">
                    Ce urmărește intervievatorul: {current.interviewerNote}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {RATING_BUTTONS.map((b) => (
                    <button
                      key={b.rating}
                      type="button"
                      onClick={() => handleRate(b.rating)}
                      className={`focus-ring rounded-full px-4 py-2 text-sm font-semibold text-white ${b.style}`}
                    >
                      {b.label} <span className="hidden sm:inline">({b.key})</span>
                    </button>
                  ))}
                  {queue.length > 1 && (
                    <SecondaryButton onClick={handleSkip}>
                      Sari fără notare <span className="hidden sm:inline">(N)</span>
                    </SecondaryButton>
                  )}
                </div>
              </div>
            )}
          </Card>
          <p className="mt-2 text-xs text-mint-600 dark:text-mint-400">
            {queue.length} rămase în coadă
            <span className="hidden sm:inline"> · Space = arată răspuns, 1-4 = notează, N = următoarea</span>
          </p>
        </div>
      )}

    </div>
  );
}
