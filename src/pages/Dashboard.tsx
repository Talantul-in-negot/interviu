import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore, useAllQuestions } from '../store/useAppStore';
import { CATEGORY_LABELS, type Category } from '../data/types';
import { Card, EmptyState } from '../components/Shared';

function lastNDays(n: number): string[] {
  const days: string[] = [];
  const cursor = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(cursor);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export function Dashboard() {
  const allQuestions = useAllQuestions();
  const allReviews = useAppStore((s) => s.reviewLog);

  const categoryOf = useMemo(() => new Map(allQuestions.map((q) => [q.id, q.category])), [allQuestions]);

  const ids = useMemo(() => new Set(allQuestions.map((q) => q.id)), [allQuestions]);
  const reviewLog = useMemo(() => allReviews.filter((r) => ids.has(r.questionId)), [allReviews, ids]);

  const reviewsByDay = useMemo(() => {
    const days = lastNDays(30);
    const counts = new Map(days.map((d) => [d, 0]));
    for (const r of reviewLog) {
      const key = r.at.slice(0, 10);
      if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return days.map((d) => ({ day: d.slice(5), count: counts.get(d) ?? 0 }));
  }, [reviewLog]);

  const accuracyByCategory = useMemo(() => {
    const totals = new Map<Category, { total: number; good: number }>();
    for (const r of reviewLog) {
      const cat = categoryOf.get(r.questionId);
      if (!cat) continue;
      const bucket = totals.get(cat) ?? { total: 0, good: 0 };
      bucket.total += 1;
      if (r.rating === 'good' || r.rating === 'easy') bucket.good += 1;
      totals.set(cat, bucket);
    }
    return Array.from(totals.entries())
      .map(([category, { total, good }]) => ({
        category: CATEGORY_LABELS[category],
        accuracy: total > 0 ? Math.round((good / total) * 100) : 0,
        total,
      }))
      .sort((a, b) => a.accuracy - b.accuracy);
  }, [categoryOf, reviewLog]);

  const totalReviews = reviewLog.length;
  const weakest = accuracyByCategory.filter((c) => c.total >= 2).slice(0, 3);

  if (totalReviews === 0) {
    return (
      <EmptyState
        title="Încă n-ai niciun istoric"
        description="Statisticile apar după ce începi să studiezi — fă câteva flashcard-uri sau un interviu simulat."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">Progresul tău</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="text-center">
          <p className="text-3xl font-bold text-mint-700 dark:text-mint-200">{totalReviews}</p>
          <p className="text-sm text-mint-600 dark:text-mint-400">Total revizuiri</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-mint-700 dark:text-mint-200">
            {Math.round(totalReviews * 0.75)}min
          </p>
          <p className="text-sm text-mint-600 dark:text-mint-400">Timp estimat de studiu</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-mint-700 dark:text-mint-200">
            {weakest[0]?.category ?? '—'}
          </p>
          <p className="text-sm text-mint-600 dark:text-mint-400">Cea mai slabă categorie</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-semibold">Revizuiri pe zi (ultimele 30 de zile)</h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reviewsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d2ecc7" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={3} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#52923e" radius={[4, 4, 0, 0]} name="Revizuiri" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Acuratețe pe categorie</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={accuracyByCategory} layout="vertical" margin={{ left: 100 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d2ecc7" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
              <YAxis type="category" dataKey="category" tick={{ fontSize: 11 }} width={100} />
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Bar dataKey="accuracy" fill="#8fcb76" radius={[0, 4, 4, 0]} name="Acuratețe" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
