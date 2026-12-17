import { beforeEach, describe, expect, it, vi } from 'vitest';

const STORE = 'interviewprep-store';

async function freshStore() {
  vi.resetModules(); // the store reads its saved state when the module loads
  return (await import('./useAppStore')).useAppStore;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('the AI key', () => {
  it('is kept for the open tab only, never written to localStorage', async () => {
    const store = await freshStore();
    store.getState().updateSettings({ aiApiKey: 'sk-secret' });
    store.getState().updateSettings({ theme: 'dark' }); // any later write must not bring it back
    expect(store.getState().settings.aiApiKey).toBe('sk-secret');
    expect(sessionStorage.getItem('interviewprep-ai-key')).toBe('sk-secret');
    expect(localStorage.getItem(STORE)).not.toContain('sk-secret');
  });

  it('survives a reload of the page in the same tab', async () => {
    (await freshStore()).getState().updateSettings({ aiApiKey: 'sk-secret' });
    expect((await freshStore()).getState().settings.aiApiKey).toBe('sk-secret');
  });

  it('moves a key saved by an older version out of localStorage', async () => {
    localStorage.setItem(STORE, JSON.stringify({ state: { settings: { aiApiKey: 'sk-old', aiFeedbackEnabled: true } }, version: 0 }));
    const store = await freshStore();
    expect(store.getState().settings.aiApiKey).toBe('sk-old');
    await Promise.resolve(); // the clean-up write is queued right after loading
    expect(localStorage.getItem(STORE)).not.toContain('sk-old');
    expect(sessionStorage.getItem('interviewprep-ai-key')).toBe('sk-old');
  });
});

describe('saved settings', () => {
  it('are completed with the defaults, so a setting added later is never undefined', async () => {
    localStorage.setItem(STORE, JSON.stringify({ state: { settings: { theme: 'dark' } }, version: 0 }));
    const { settings } = (await freshStore()).getState();
    expect(settings.theme).toBe('dark');
    expect(settings.mockQuestionCount).toBe(10);
    expect(settings.mockTimerSeconds).toBe(120);
  });

  it('repair a time of 0 that an earlier version could save', async () => {
    localStorage.setItem(STORE, JSON.stringify({ state: { settings: { mockTimerSeconds: 0 } }, version: 0 }));
    expect((await freshStore()).getState().settings.mockTimerSeconds).toBe(15);
  });
});
