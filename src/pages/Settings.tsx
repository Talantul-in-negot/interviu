import { useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card, PrimaryButton, SecondaryButton, ErrorState, TimerSecondsInput } from '../components/Shared';

export function Settings() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const exportData = useAppStore((s) => s.exportData);
  const importData = useAppStore((s) => s.importData);
  const resetAllProgress = useAppStore((s) => s.resetAllProgress);

  const fileRef = useRef<HTMLInputElement>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [importOk, setImportOk] = useState(false);

  function handleExport() {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interviewprep-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportFile(file: File) {
    setImportErrors([]);
    setImportOk(false);
    try {
      const raw = JSON.parse(await file.text());
      const result = importData(raw);
      if (result.ok) setImportOk(true);
      else setImportErrors(result.errors);
    } catch {
      setImportErrors(['Fișierul nu este un JSON valid.']);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">Setări</h1>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Interviu simulat — valori implicite</h2>
        <label className="flex flex-col gap-1 text-sm">
          Număr implicit de întrebări
          <select
            className="focus-ring w-32 rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
            value={settings.mockQuestionCount}
            onChange={(e) => updateSettings({ mockQuestionCount: Number(e.target.value) as 5 | 10 | 20 })}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Timp implicit per întrebare (secunde)
          <TimerSecondsInput
            className="focus-ring w-32 rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
            value={settings.mockTimerSeconds}
            onCommit={(n) => updateSettings({ mockTimerSeconds: n })}
          />
        </label>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Feedback AI (opțional)</h2>
        <p className="text-sm text-mint-600 dark:text-mint-400">
          Dezactivat implicit. Cheia API rămâne doar cât timp ține fila deschisă: nu se scrie pe disc, nu e
          inclusă în export și e trimisă direct către furnizorul ales — niciodată altundeva. La o sesiune nouă o introduci din nou.
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.aiFeedbackEnabled}
            onChange={(e) => updateSettings({ aiFeedbackEnabled: e.target.checked })}
          />
          Activează butonul „Primește feedback AI” în interviul simulat
        </label>
        {settings.aiFeedbackEnabled && (
          <>
            <label className="flex flex-col gap-1 text-sm">
              Furnizor
              <select
                className="focus-ring w-48 rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
                value={settings.aiProvider}
                onChange={(e) => updateSettings({ aiProvider: e.target.value as 'anthropic' | 'openai' })}
              >
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="openai">OpenAI</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Cheie API
              <input
                type="password"
                autoComplete="off"
                className="focus-ring rounded-lg border border-mint-300 bg-white px-2 py-2 dark:border-mint-700 dark:bg-mint-950"
                value={settings.aiApiKey}
                onChange={(e) => updateSettings({ aiApiKey: e.target.value })}
                placeholder="sk-..."
              />
            </label>
          </>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Date</h2>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton onClick={handleExport}>Exportă datele (JSON)</PrimaryButton>
          <SecondaryButton onClick={() => fileRef.current?.click()}>Importă din JSON</SecondaryButton>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportFile(file);
              e.target.value = '';
            }}
          />
        </div>
        {importOk && (
          <p className="text-sm text-mint-700 dark:text-mint-300" role="status">
            Import reușit.
          </p>
        )}
        {importErrors.length > 0 && (
          <ErrorState
            message={`Importul a eșuat:\n${importErrors.map((e) => `• ${e}`).join('\n')}`}
          />
        )}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Sigur vrei să ștergi tot progresul de studiu? Întrebările rămân.')) {
                resetAllProgress();
              }
            }}
            className="focus-ring rounded-full border border-rose-400 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-700 dark:text-rose-300 dark:hover:bg-rose-950"
          >
            Resetează tot progresul
          </button>
        </div>
      </Card>
    </div>
  );
}
