import type { Question } from '../data/types';
import type { AppSettings, QuestionProgress, ReviewLogEntry } from '../data/progress';
import { DEFAULT_SETTINGS } from '../data/progress';

export const EXPORT_SCHEMA_VERSION = 1;

export interface ExportedData {
  schemaVersion: number;
  exportedAt: string;
  customQuestions: Question[];
  progress: Record<string, QuestionProgress>;
  reviewLog: ReviewLogEntry[];
  settings: AppSettings;
}

export interface ImportResult {
  ok: boolean;
  data?: ExportedData;
  errors: string[];
}

const DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

function isQuestion(x: unknown, path: string, errors: string[]): x is Question {
  if (typeof x !== 'object' || x === null) {
    errors.push(`${path}: nu este un obiect`);
    return false;
  }
  const q = x as Record<string, unknown>;
  let ok = true;
  for (const field of ['id', 'text', 'category', 'difficulty', 'answerMd']) {
    if (typeof q[field] !== 'string' || (q[field] as string).length === 0) {
      errors.push(`${path}: câmpul "${field}" lipsește sau nu e un text valid`);
      ok = false;
    }
  }
  if (typeof q.difficulty === 'string' && !DIFFICULTIES.has(q.difficulty)) {
    errors.push(`${path}: dificultatea "${q.difficulty}" nu e validă (easy|medium|hard)`);
    ok = false;
  }
  if (q.tags !== undefined && !Array.isArray(q.tags)) {
    errors.push(`${path}: "tags" trebuie să fie o listă`);
    ok = false;
  }
  return ok;
}

/** Validates the shape of an imported JSON export, collecting human-readable errors. */
export function validateImport(raw: unknown): ImportResult {
  const errors: string[] = [];

  if (typeof raw !== 'object' || raw === null) {
    return { ok: false, errors: ['Fișierul nu conține un obiect JSON valid.'] };
  }
  const obj = raw as Record<string, unknown>;

  if (typeof obj.schemaVersion !== 'number') {
    errors.push('Lipsește "schemaVersion" (număr).');
  } else if (obj.schemaVersion > EXPORT_SCHEMA_VERSION) {
    errors.push(
      `Fișierul a fost exportat dintr-o versiune mai nouă a aplicației (schema ${obj.schemaVersion}), ` +
        `iar această versiune suportă până la ${EXPORT_SCHEMA_VERSION}.`,
    );
  }

  if (!Array.isArray(obj.customQuestions)) {
    errors.push('Lipsește lista "customQuestions" (sau nu e o listă).');
  } else {
    obj.customQuestions.forEach((q, i) => isQuestion(q, `customQuestions[${i}]`, errors));
  }

  if (typeof obj.progress !== 'object' || obj.progress === null || Array.isArray(obj.progress)) {
    errors.push('Lipsește obiectul "progress" (sau nu e un obiect).');
  }

  if (!Array.isArray(obj.reviewLog)) {
    errors.push('Lipsește lista "reviewLog" (sau nu e o listă).');
  }

  if (typeof obj.settings !== 'object' || obj.settings === null) {
    errors.push('Lipsește obiectul "settings".');
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    errors: [],
    data: {
      schemaVersion: obj.schemaVersion as number,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      customQuestions: obj.customQuestions as Question[],
      progress: obj.progress as Record<string, QuestionProgress>,
      reviewLog: obj.reviewLog as ReviewLogEntry[],
      settings: { ...DEFAULT_SETTINGS, ...(obj.settings as Partial<AppSettings>) },
    },
  };
}

export function buildExport(
  customQuestions: Question[],
  progress: Record<string, QuestionProgress>,
  reviewLog: ReviewLogEntry[],
  settings: AppSettings,
): ExportedData {
  return {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    customQuestions,
    progress,
    reviewLog,
    // never export the raw API key
    settings: { ...settings, aiApiKey: '' },
  };
}
