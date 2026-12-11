export interface FeedbackRequest {
  question: string;
  modelAnswer: string;
  userAnswer: string;
  provider: 'anthropic' | 'openai';
  apiKey: string;
}

export interface FeedbackResult {
  ok: boolean;
  text?: string;
  error?: string;
}

const PROMPT = (q: string, model: string, user: string) =>
  `Ești un intervievator tehnic. Întrebarea: "${q}"\n\nRăspunsul model: ${model}\n\n` +
  `Răspunsul candidatului: ${user || '(nu a scris nimic)'}\n\n` +
  `Oferă un feedback scurt (sub 120 cuvinte), în română, structurat în: puncte forte, lacune, o singură ` +
  `sugestie de îmbunătățire. Nu repeta integral răspunsul model.`;

/**
 * Calls the user's own provider directly from the browser with their own API key.
 * Note: some providers block browser-origin requests (CORS) outside of their own
 * playground/SDK proxy setups — if so, this surfaces a clear error rather than hanging.
 */
export async function requestFeedback(req: FeedbackRequest): Promise<FeedbackResult> {
  if (!req.apiKey.trim()) {
    return { ok: false, error: 'Lipsește cheia API. Adaug-o în Setări.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    if (req.provider === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': req.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5',
          max_tokens: 300,
          messages: [{ role: 'user', content: PROMPT(req.question, req.modelAnswer, req.userAnswer) }],
        }),
        signal: controller.signal,
      });
      if (!res.ok) return { ok: false, error: `Eroare API (${res.status}): ${await res.text()}` };
      const data = await res.json();
      return { ok: true, text: data.content?.[0]?.text ?? 'Fără răspuns.' };
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${req.apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        max_tokens: 300,
        messages: [{ role: 'user', content: PROMPT(req.question, req.modelAnswer, req.userAnswer) }],
      }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, error: `Eroare API (${res.status}): ${await res.text()}` };
    const data = await res.json();
    return { ok: true, text: data.choices?.[0]?.message?.content ?? 'Fără răspuns.' };
  } catch (e) {
    const timedOut = e instanceof DOMException && e.name === 'AbortError';
    return {
      ok: false,
      error: timedOut
        ? 'Cererea a durat prea mult și a fost anulată.'
        : `Nu s-a putut contacta furnizorul (poate fi o restricție CORS din browser): ${
            e instanceof Error ? e.message : String(e)
          }`,
    };
  } finally {
    clearTimeout(timeout);
  }
}
