import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { statusOf } from '../lib/scheduler';
import { Card, PrimaryButton, SecondaryButton } from '../components/Shared';
import { RobotMascot } from '../components/RobotMascot';
import { useAssistantUi } from '../store/useAssistantUi';

function computeStreak(reviewLog: { at: string }[]): number {
  if (reviewLog.length === 0) return 0;
  const days = new Set(reviewLog.map((r) => r.at.slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (streak === 0 && key === new Date().toISOString().slice(0, 10)) {
      // today has no review yet — don't break the streak for that alone
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function Home() {
  const allQuestions = useAppStore((s) => s.allQuestions)();
  const progressOf = useAppStore((s) => s.progressOf);
  const reviewLog = useAppStore((s) => s.reviewLog);
  const heroRef = useRef<HTMLDivElement>(null);
  const openAssistant = useAssistantUi((s) => s.openAssistant);

  const { due, fresh, mastered } = useMemo(() => {
    const now = new Date();
    let due = 0;
    let fresh = 0;
    let mastered = 0;
    for (const q of allQuestions) {
      const status = statusOf(progressOf(q.id).scheduling, now);
      if (status === 'due') due += 1;
      else if (status === 'new') fresh += 1;
      else if (status === 'mastered') mastered += 1;
    }
    return { due, fresh, mastered };
  }, [allQuestions, progressOf]);

  const streak = useMemo(() => computeStreak(reviewLog), [reviewLog]);

  return (
    <div className="flex flex-col gap-6">
      <div ref={heroRef} className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <RobotMascot size={120} lookAtRef={heroRef} onClick={openAssistant} />
        <div>
          <h1 className="text-2xl font-bold">Pregătește-te pentru interviul tehnic</h1>
          <p className="mt-1 text-mint-700 dark:text-mint-300">
            {allQuestions.length} întrebări Java / Spring / SQL / Angular, cu răspunsuri
            model și repetiție spațiată.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="text-center">
          <p className="text-3xl font-bold text-mint-700 dark:text-mint-200">{due + fresh}</p>
          <p className="text-sm text-mint-600 dark:text-mint-400">De revizuit azi</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-mint-700 dark:text-mint-200">{fresh}</p>
          <p className="text-sm text-mint-600 dark:text-mint-400">Noi</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-mint-700 dark:text-mint-200">{mastered}</p>
          <p className="text-sm text-mint-600 dark:text-mint-400">Stăpânite</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-mint-700 dark:text-mint-200">🔥 {streak}</p>
          <p className="text-sm text-mint-600 dark:text-mint-400">Zile la rând</p>
        </Card>
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Gata de studiu?</p>
          <p className="text-sm text-mint-600 dark:text-mint-400">
            Flashcard-uri pentru repetiție rapidă, sau un interviu simulat cronometrat.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/flashcards">
            <PrimaryButton>Flashcard-uri</PrimaryButton>
          </Link>
          <Link to="/mock">
            <SecondaryButton>Interviu simulat</SecondaryButton>
          </Link>
        </div>
      </Card>
    </div>
  );
}
