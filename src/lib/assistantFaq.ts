/** Hardcoded answers about using the app itself, ported from helper.js's FAQ list. */
export interface FaqEntry {
  pattern: RegExp;
  question: string;
  answer: string;
  goLabel?: string;
  goPath?: string;
}

export const FAQS: FaqEntry[] = [
  {
    pattern: /(cum|de unde).*(invat|incep|folos|studi)|ajutor|cum merge/,
    question: 'Cum învăț cu aplicația?',
    answer:
      'La Flashcard-uri te autotestezi rapid (Space = arată răspunsul, 1-4 = notează Din nou/Greu/Bine/Ușor). La Interviu simulat primești mai multe întrebări cronometrate, ca la un interviu real.',
    goLabel: 'Mergi la Flashcard-uri',
    goPath: '/flashcards',
  },
  {
    pattern: /export|import|salvez|backup/,
    question: 'Cum îmi salvez progresul?',
    answer:
      'Din Setări poți exporta tot progresul într-un fișier JSON și îl poți importa oricând, pe orice dispozitiv.',
    goLabel: 'Deschide Setări',
    goPath: '/settings',
  },
  {
    pattern: /cauta|caut|gasesc|glosar/,
    question: 'Cum caut o întrebare anume?',
    answer: 'Pe pagina Caută poți filtra după categorie, dificultate, tag sau un cuvânt din text.',
    goLabel: 'Deschide Caută',
    goPath: '/browse',
  },
  {
    pattern: /adaug|propri|intrebare noua/,
    question: 'Cum adaug propriile întrebări?',
    answer:
      'La Întrebările mele poți adăuga o întrebare nouă, cu răspuns model scris în Markdown (cu previzualizare).',
    goLabel: 'Adaugă o întrebare',
    goPath: '/my-questions',
  },
  {
    pattern: /(vad|vezi|arata).*progres|cat am (invatat|acoperit)|acoper|statistic|stapanit/,
    question: 'Cum văd ce am învățat?',
    answer:
      'Pe pagina Progres vezi recenziile pe zi, acuratețea pe categorie și care sunt cele mai slabe categorii.',
    goLabel: 'Deschide Progres',
    goPath: '/dashboard',
  },
  {
    pattern: /tema|intunecat|culoare|decor/,
    question: 'Cum schimb tema?',
    answer: 'Din butonul ☀️ / 🌙 / 🖥️ din antet treci între temă deschisă, întunecată și cea a sistemului.',
  },
  {
    pattern: /unde se (salveaza|pastreaza)|telefon|alt calculator|alt browser/,
    question: 'Unde se salvează progresul meu?',
    answer:
      'Tot progresul rămâne local, în acest browser. Dacă treci pe alt dispozitiv sau browser, exportă mai întâi datele din Setări.',
  },
];
