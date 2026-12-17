import { useState } from 'react';
import { useAppStore, useDomain } from '../store/useAppStore';
import type { Category, Difficulty, Question } from '../data/types';
import { DOMAIN_OF_CATEGORY } from '../data/domains';
import { CategoryBadge, DifficultyBadge, Card, EmptyState, PrimaryButton, SecondaryButton, ErrorState } from '../components/Shared';
import { MarkdownAnswer } from '../components/MarkdownAnswer';

interface DraftState {
  text: string;
  category: Category;
  difficulty: Difficulty;
  tags: string;
  answerMd: string;
}

const EMPTY_DRAFT: DraftState = {
  text: '',
  category: '',
  difficulty: 'medium',
  tags: '',
  answerMd: '',
};

function toDraft(q: Question): DraftState {
  return {
    text: q.text,
    category: q.category,
    difficulty: q.difficulty,
    tags: q.tags.join(', '),
    answerMd: q.answerMd,
  };
}

export function MyQuestions() {
  const domain = useDomain();
  const allCustom = useAppStore((s) => s.customQuestions);
  const customQuestions = allCustom.filter((q) => DOMAIN_OF_CATEGORY[q.category] === domain.id);
  const addQuestion = useAppStore((s) => s.addQuestion);
  const updateQuestion = useAppStore((s) => s.updateQuestion);
  const deleteQuestion = useAppStore((s) => s.deleteQuestion);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftState | null>(null);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startNew() {
    setEditingId('new');
    setDraft({ ...EMPTY_DRAFT, category: domain.categories[0].id });
    setPreview(false);
    setError(null);
  }

  function startEdit(q: Question) {
    setEditingId(q.id);
    setDraft(toDraft(q));
    setPreview(false);
    setError(null);
  }

  function cancel() {
    setEditingId(null);
    setDraft(null);
  }

  function save() {
    if (!draft) return;
    if (draft.text.trim().length === 0 || draft.answerMd.trim().length === 0) {
      setError('Întrebarea și răspunsul model sunt obligatorii.');
      return;
    }
    const tags = draft.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = {
      text: draft.text.trim(),
      category: draft.category,
      difficulty: draft.difficulty,
      tags,
      answerMd: draft.answerMd.trim(),
    };
    if (editingId === 'new') addQuestion(payload);
    else if (editingId) updateQuestion(editingId, payload);
    cancel();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Întrebările mele</h1>
        {editingId === null && <PrimaryButton onClick={startNew}>+ Adaugă întrebare</PrimaryButton>}
      </div>

      {editingId !== null && draft && (
        <Card className="flex flex-col gap-3">
          <h2 className="font-semibold">{editingId === 'new' ? 'Întrebare nouă' : 'Editează întrebarea'}</h2>
          {error && <ErrorState message={error} />}
          <label className="flex flex-col gap-1 text-sm">
            Întrebarea
            <input
              className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
              value={draft.text}
              onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1 text-sm">
              Categorie
              <select
                className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
              >
                {domain.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Dificultate
              <select
                className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
                value={draft.difficulty}
                onChange={(e) => setDraft({ ...draft, difficulty: e.target.value as Difficulty })}
              >
                <option value="easy">Ușor</option>
                <option value="medium">Mediu</option>
                <option value="hard">Dificil</option>
              </select>
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm">
              Tag-uri (separate prin virgulă)
              <input
                className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
                value={draft.tags}
                onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
              />
            </label>
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium" htmlFor="answerMd">
              Răspuns model (Markdown)
            </label>
            <button
              type="button"
              className="focus-ring text-sm text-mint-700 underline dark:text-mint-300"
              onClick={() => setPreview((p) => !p)}
            >
              {preview ? 'Editează' : 'Previzualizează'}
            </button>
          </div>
          {preview ? (
            <div className="rounded-lg border border-mint-300 p-3 dark:border-mint-700">
              <MarkdownAnswer markdown={draft.answerMd} />
            </div>
          ) : (
            <textarea
              id="answerMd"
              className="focus-ring min-h-[160px] rounded-lg border border-mint-300 bg-white p-2 font-mono text-sm dark:border-mint-700 dark:bg-mint-950"
              value={draft.answerMd}
              onChange={(e) => setDraft({ ...draft, answerMd: e.target.value })}
            />
          )}
          <div className="flex gap-2">
            <PrimaryButton onClick={save}>Salvează</PrimaryButton>
            <SecondaryButton onClick={cancel}>Anulează</SecondaryButton>
          </div>
        </Card>
      )}

      {customQuestions.length === 0 ? (
        <EmptyState
          title="N-ai adăugat încă nicio întrebare"
          description="Poți adăuga propriile întrebări de interviu, cu răspuns model în Markdown."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {customQuestions.map((q) => (
            <li key={q.id}>
              <Card className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={q.category} />
                  <DifficultyBadge difficulty={q.difficulty} />
                </div>
                <p className="font-medium">{q.text}</p>
                <div className="flex gap-2">
                  <SecondaryButton onClick={() => startEdit(q)}>Editează</SecondaryButton>
                  <button
                    type="button"
                    onClick={() => deleteQuestion(q.id)}
                    className="focus-ring rounded-full border border-rose-400 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-700 dark:text-rose-300 dark:hover:bg-rose-950"
                  >
                    Șterge
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
