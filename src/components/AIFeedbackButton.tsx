import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { requestFeedback } from '../lib/aiFeedback';
import { SecondaryButton, ErrorState } from './Shared';

export function AIFeedbackButton({
  question,
  modelAnswer,
  userAnswer,
}: {
  question: string;
  modelAnswer: string;
  userAnswer: string;
}) {
  const settings = useAppStore((s) => s.settings);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!settings.aiFeedbackEnabled) return null;

  async function run() {
    setLoading(true);
    setError(null);
    setFeedback(null);
    const result = await requestFeedback({
      question,
      modelAnswer,
      userAnswer,
      provider: settings.aiProvider,
      apiKey: settings.aiApiKey,
    });
    setLoading(false);
    if (result.ok) setFeedback(result.text ?? '');
    else setError(result.error ?? 'Eroare necunoscută.');
  }

  return (
    <div className="flex flex-col gap-2">
      <SecondaryButton type="button" onClick={run} disabled={loading}>
        {loading ? 'Se analizează...' : '🤖 Primește feedback AI'}
      </SecondaryButton>
      {error && <ErrorState message={error} />}
      {feedback && (
        <div className="rounded-lg bg-mint-100 p-3 text-sm dark:bg-mint-900" role="status">
          {feedback}
        </div>
      )}
    </div>
  );
}
