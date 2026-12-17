import { useEffect, useState } from 'react';
import type { CategoryDef } from '../data/domains';
import { MIN_TIMER_SECONDS, clampTimerSeconds } from '../data/progress';
import type { Category, Difficulty } from '../data/types';
import { CATEGORY_LABELS } from '../data/types';

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  easy: 'bg-mint-100 text-mint-700 dark:bg-mint-800 dark:text-mint-100',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-100',
  hard: 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-100',
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Ușor',
  medium: 'Mediu',
  hard: 'Dificil',
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className="rounded-full bg-mint-200/80 px-2.5 py-0.5 text-xs font-medium text-mint-800 dark:bg-mint-800 dark:text-mint-100">
      {CATEGORY_LABELS[category]}
    </span>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_STYLE[difficulty]}`}>
      {DIFFICULTY_LABEL[difficulty]}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-mint-300 bg-white/60 p-10 text-center dark:border-mint-700 dark:bg-mint-900/40"
    >
      <p className="text-lg font-semibold">{title}</p>
      <p className="max-w-md text-sm text-mint-700 dark:text-mint-300">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="whitespace-pre-line rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200"
    >
      {message}
    </div>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-mint-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-mint-800 dark:bg-mint-950/60 ${className}`}
    >
      {children}
    </div>
  );
}

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className = '', ...rest } = props;
  return (
    <button
      {...rest}
      className={`focus-ring rounded-full bg-mint-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-mint-700 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    />
  );
}

export function SecondaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className = '', ...rest } = props;
  return (
    <button
      {...rest}
      className={`focus-ring rounded-full border border-mint-400 bg-white/70 px-4 py-2 text-sm font-semibold text-mint-800 transition hover:bg-mint-100 dark:border-mint-600 dark:bg-mint-900/60 dark:text-mint-100 dark:hover:bg-mint-800 ${className}`}
    />
  );
}

/** The <option>s of a category picker; categories that have a group are listed under a heading for it. */
export function CategoryOptions({ categories }: { categories: CategoryDef[] }) {
  const sections: { group?: string; items: CategoryDef[] }[] = [];
  for (const c of categories) {
    const last = sections[sections.length - 1];
    if (last && last.group === c.group) last.items.push(c);
    else sections.push({ group: c.group, items: [c] });
  }
  const options = (items: CategoryDef[]) =>
    items.map((c) => (
      <option key={c.id} value={c.id}>
        {c.label}
      </option>
    ));
  return (
    <>
      {sections.map((s) =>
        s.group ? (
          <optgroup key={s.group} label={s.group}>
            {options(s.items)}
          </optgroup>
        ) : (
          options(s.items)
        ),
      )}
    </>
  );
}

/**
 * Seconds-per-question field. The text is kept as typed and checked when you leave the field (or press Enter),
 * so you can clear it and retype a number; an empty field goes back to the previous value.
 */
export function TimerSecondsInput({ value, onCommit, className }: { value: number; onCommit: (seconds: number) => void; className?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const n = text.trim() === '' ? value : clampTimerSeconds(Number(text), value);
    setText(String(n));
    if (n !== value) onCommit(n);
  };
  return (
    <input
      type="number"
      inputMode="numeric"
      min={MIN_TIMER_SECONDS}
      step={15}
      className={className}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
    />
  );
}
