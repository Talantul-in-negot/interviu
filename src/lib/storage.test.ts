import { describe, it, expect } from 'vitest';
import { validateImport, buildExport, EXPORT_SCHEMA_VERSION } from './storage';
import { DEFAULT_SETTINGS } from '../data/progress';

const validQuestion = {
  id: 'q1',
  text: 'What is a closure?',
  category: 'oop',
  difficulty: 'easy',
  answerMd: 'A function with captured scope.',
  tags: ['js'],
};

describe('buildExport / validateImport round-trip', () => {
  it('round-trips a valid export', () => {
    const exported = buildExport([validQuestion as any], {}, [], DEFAULT_SETTINGS);
    const result = validateImport(JSON.parse(JSON.stringify(exported)));
    expect(result.ok).toBe(true);
    expect(result.data?.customQuestions).toHaveLength(1);
    expect(result.data?.schemaVersion).toBe(EXPORT_SCHEMA_VERSION);
  });

  it('strips the API key on export', () => {
    const exported = buildExport([], {}, [], { ...DEFAULT_SETTINGS, aiApiKey: 'secret' });
    expect(exported.settings.aiApiKey).toBe('');
  });

  it('rejects non-object input', () => {
    expect(validateImport(null).ok).toBe(false);
    expect(validateImport('oops').ok).toBe(false);
    expect(validateImport(42).ok).toBe(false);
  });

  it('rejects a question missing required fields', () => {
    const bad = buildExport([{ id: 'q1' } as any], {}, [], DEFAULT_SETTINGS);
    const result = validateImport(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('text'))).toBe(true);
  });

  it('rejects an invalid difficulty value', () => {
    const bad = buildExport(
      [{ ...validQuestion, difficulty: 'impossible' } as any],
      {},
      [],
      DEFAULT_SETTINGS,
    );
    const result = validateImport(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('dificultatea'))).toBe(true);
  });

  it('rejects a newer schema version than supported', () => {
    const bad = { ...buildExport([], {}, [], DEFAULT_SETTINGS), schemaVersion: 999 };
    const result = validateImport(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('mai nouă'))).toBe(true);
  });

  it('reports every missing top-level field, not just the first', () => {
    const result = validateImport({});
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(4);
  });
});
