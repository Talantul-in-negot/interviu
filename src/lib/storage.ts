import type { Question } from '../data/types';
import { CATEGORIES } from '../data/types';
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
const CATEGORY_SET = new Set<string>(CATEGORIES);
const RATINGS = new Set(['again', 'hard', 'good', 'easy']);
const MODES = new Set(['flashcard', 'mock']);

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
  if (typeof q.category === 'string' && !CATEGORY_SET.has(q.category)) {
    errors.push(`${path}: categoria "${q.category}" nu e validă`);
    ok = false;
  }
  if (!Array.isArray(q.tags) || !q.tags.every((t) => typeof t === 'string')) {
    errors.push(`${path}: "tags" trebuie să fie o listă de texte`);
    ok = false;
  }
  return ok;
}

function isSchedulingState(x: unknown): boolean {
  if (typeof x !== 'object' || x === null) return false;
  const s = x as Record<string, unknown>;
  return (
    typeof s.ease === 'number' &&
    typeof s.interval === 'number' &&
    typeof s.repetitions === 'number' &&
    typeof s.lapses === 'number' &&
    typeof s.dueDate === 'string' &&
    (s.lastReviewedAt === null || typeof s.lastReviewedAt === 'string')
  );
}

function isQuestionProgressEntry(x: unknown, path: string, errors: string[]): boolean {
  if (typeof x !== 'object' || x === null) {
    errors.push(`${path}: nu este un obiect`);
    return false;
  }
  const p = x as Record<string, unknown>;
  let ok = true;
  if (!isSchedulingState(p.scheduling)) {
    errors.push(`${path}: "scheduling" lipsește sau nu e valid`);
    ok = false;
  }
  if (typeof p.notes !== 'string') {
    errors.push(`${path}: "notes" lipsește sau nu e text`);
    ok = false;
  }
  return ok;
}

function isReviewLogEntry(x: unknown, path: string, errors: string[]): boolean {
  if (typeof x !== 'object' || x === null) {
    errors.push(`${path}: nu este un obiect`);
    return false;
  }
  const e = x as Record<string, unknown>;
  let ok = true;
  if (typeof e.questionId !== 'string' || e.questionId.length === 0) {
    errors.push(`${path}: "questionId" lipsește sau nu e text`);
    ok = false;
  }
  if (typeof e.rating !== 'string' || !RATINGS.has(e.rating)) {
    errors.push(`${path}: "rating" lipsește sau nu e valid`);
    ok = false;
  }
  if (typeof e.at !== 'string') {
    errors.push(`${path}: "at" lipsește sau nu e text`);
    ok = false;
  }
  if (typeof e.mode !== 'string' || !MODES.has(e.mode)) {
    errors.push(`${path}: "mode" lipsește sau nu e valid`);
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
  } else {
    for (const [id, entry] of Object.entries(obj.progress as Record<string, unknown>)) {
      isQuestionProgressEntry(entry, `progress["${id}"]`, errors);
    }
  }

  if (!Array.isArray(obj.reviewLog)) {
    errors.push('Lipsește lista "reviewLog" (sau nu e o listă).');
  } else {
    obj.reviewLog.forEach((e, i) => isReviewLogEntry(e, `reviewLog[${i}]`, errors));
  }

  if (typeof obj.settings !== 'object' || obj.settings === null) {
    errors.push('Lipsește obiectul "settings".');
  } else {
    const st = obj.settings as Record<string, unknown>;
    if (st.theme !== undefined && !['light', 'dark', 'system'].includes(st.theme as string)) {
      errors.push('settings.theme nu e valid (light|dark|system).');
    }
    if (st.aiProvider !== undefined && !['anthropic', 'openai'].includes(st.aiProvider as string)) {
      errors.push('settings.aiProvider nu e valid (anthropic|openai).');
    }
    if (st.mockQuestionCount !== undefined && ![5, 10, 20].includes(st.mockQuestionCount as number)) {
      errors.push('settings.mockQuestionCount nu e valid (5|10|20).');
    }
    if (st.mockTimerSeconds !== undefined && (typeof st.mockTimerSeconds !== 'number' || st.mockTimerSeconds < 15)) {
      errors.push('settings.mockTimerSeconds trebuie să fie un număr ≥ 15.');
    }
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
