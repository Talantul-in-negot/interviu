import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppStore, useAllQuestions } from '../store/useAppStore';
import { buildSession, recordAnswer, summarize, type MockSessionState } from '../lib/mockSession';
import type { Rating } from '../lib/scheduler';
import { CATEGORIES, CATEGORY_LABELS, type Category } from '../data/types';
import { CategoryBadge, DifficultyBadge, Card, PrimaryButton, SecondaryButton, EmptyState } from '../components/Shared';
import { MarkdownAnswer } from '../components/MarkdownAnswer';
import { RobotMascot } from '../components/RobotMascot';
import { AIFeedbackButton } from '../components/AIFeedbackButton';
import { useAssistantUi } from '../store/useAssistantUi';

const COUNT_OPTIONS = [5, 10, 20] as const;

export function MockInterview() {
  const allQuestions = useAllQuestions();
  const rate = useAppStore((s) => s.rate);
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [category, setCategory] = useState<Category | 'all'>('all');
  const [session, setSession] = useState<MockSessionState | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [notes, setNotes] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(settings.mockTimerSeconds);
  const [startedAt, setStartedAt] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const openAssistant = useAssistantUi((s) => s.openAssistant);

  const questionMap = useMemo(() => new Map(allQuestions.map((q) => [q.id, q])), [allQuestions]);
  const current = session && !session.finished ? questionMap.get(session.questionIds[session.currentIndex]) : undefined;

  useEffect(() => {
    if (!session || session.finished || revealed) return;
    if (secondsLeft <= 0) {
      handleAnswer(null, true);
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, session, revealed]);

  function start() {
    const s = buildSession(allQuestions, {
      count: settings.mockQuestionCount,
      category,
      timerSeconds: settings.mockTimerSeconds,
    });
    setSession(s);
    setRevealed(false);
    setNotes('');
    setSecondsLeft(settings.mockTimerSeconds);
    setStartedAt(Date.now());
  }

  function handleAnswer(rating: Rating | null, timedOut: boolean) {
    if (!session || !current) return;
    const secondsTaken = Math.round((Date.now() - startedAt) / 1000);
    if (rating) rate(current.id, rating, 'mock');
    const next = recordAnswer(session, { userNotes: notes, rating, timedOut, secondsTaken });
    setSession(next);
    setRevealed(false);
    setNotes('');
    setSecondsLeft(settings.mockTimerSeconds);
    setStartedAt(Date.now());
  }

  if (!session) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-bold">Interviu simulat</h1>
        <Card className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Câte întrebări?
            <select
              className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
              value={settings.mockQuestionCount}
              onChange={(e) => updateSettings({ mockQuestionCount: Number(e.target.value) as 5 | 10 | 20 })}
            >
              {COUNT_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Categorie
            <select
              className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category | 'all')}
            >
              <option value="all">Toate</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Timp per întrebare (secunde)
            <input
              type="number"
              min={15}
              step={15}
              className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
              value={settings.mockTimerSeconds}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isFinite(n)) updateSettings({ mockTimerSeconds: Math.max(15, n) });
              }}
            />
          </label>
          <PrimaryButton onClick={start}>Începe interviul</PrimaryButton>
        </Card>
      </div>
    );
  }

  if (session.finished) {
    const summary = summarize(session);
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-bold">Rezultatul interviului</h1>
        <Card className="flex flex-col gap-3">
          <p>
            Ai răspuns la <strong>{summary.rated}</strong> din <strong>{summary.total}</strong> întrebări
            {summary.timedOut > 0 && <> ({summary.timedOut} fără timp suficient)</>}.
          </p>
          <p className="text-sm text-mint-600 dark:text-mint-400">
            Timp mediu per întrebare: {Math.round(summary.averageSeconds)}s
          </p>
          <div className="flex flex-wrap gap-2 text-sm">
            <span>Din nou: {summary.byRating.again}</span>
            <span>Greu: {summary.byRating.hard}</span>
            <span>Bine: {summary.byRating.good}</span>
            <span>Ușor: {summary.byRating.easy}</span>
          </div>
          <SecondaryButton onClick={() => setSession(null)}>Interviu nou</SecondaryButton>
        </Card>
      </div>
    );
  }

  if (!current) {
    return (
      <EmptyState
        title="Nicio întrebare disponibilă"
        description="Nu există întrebări pentru filtrele alese. Alege o altă categorie."
        action={<SecondaryButton onClick={() => setSession(null)}>Înapoi</SecondaryButton>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4" ref={cardRef}>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">
          Întrebarea {session.currentIndex + 1} / {session.questionIds.length}
        </h1>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            secondsLeft <= 10 ? 'bg-rose-600 text-white' : 'bg-mint-200 text-mint-800 dark:bg-mint-800 dark:text-mint-100'
          }`}
          aria-live="polite"
        >
          ⏱ {secondsLeft}s
        </span>
      </div>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <CategoryBadge category={current.category} />
            <DifficultyBadge difficulty={current.difficulty} />
          </div>
          <RobotMascot size={64} lookAtRef={cardRef} glanceKey={current.id} onClick={openAssistant} />
        </div>
        <p className="text-lg font-semibold">{current.text}</p>

        <label className="flex flex-col gap-1 text-sm">
          Notițele tale (opțional)
          <textarea
            className="focus-ring min-h-[100px] rounded-lg border border-mint-300 bg-white p-2 dark:border-mint-700 dark:bg-mint-950"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Scrie-ți răspunsul aici înainte de a-l dezvălui pe cel model..."
          />
        </label>

        {!revealed ? (
          <PrimaryButton onClick={() => setRevealed(true)}>Arată răspunsul model</PrimaryButton>
        ) : (
          <div className="flex flex-col gap-4">
            <MarkdownAnswer markdown={current.answerMd} />
            <AIFeedbackButton question={current.text} modelAnswer={current.answerMd} userAnswer={notes} />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleAnswer('again', false)}
                className="focus-ring rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Din nou
              </button>
              <button
                type="button"
                onClick={() => handleAnswer('hard', false)}
                className="focus-ring rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Greu
              </button>
              <button
                type="button"
                onClick={() => handleAnswer('good', false)}
                className="focus-ring rounded-full bg-mint-600 px-4 py-2 text-sm font-semibold text-white hover:bg-mint-700"
              >
                Bine
              </button>
              <button
                type="button"
                onClick={() => handleAnswer('easy', false)}
                className="focus-ring rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                Ușor
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
