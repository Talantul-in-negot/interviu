# InterviewPrep

Aplicație web pentru pregătirea unui interviu tehnic (Java / Spring / SQL / Angular /
AI-Python / Clean Code), cu flashcard-uri, repetiție spațiată (spaced repetition),
interviu simulat cronometrat și progres urmărit local, în browser. Nu are backend —
totul rulează și se salvează pe dispozitivul tău (`localStorage`).

## Ce conține

- **59 de întrebări** transcrise din `docs/java/aplicatia_interviu.pdf`, cu răspuns model complet
  (inclusiv cod și tabele) și, unde exista în sursă, nota intervievatorului ("Ce urmărești").
- **Flashcard-uri**: dezvăluie răspunsul, notează-ți nivelul (Greu/Mediu/Bine/Ușor) cu
  scurtături de tastatură (`Space` = arată răspunsul, `1`-`4` = notează, `N` = următoarea).
- **Interviu simulat**: alege 5/10/20 întrebări (opțional dintr-o categorie), cu
  cronometru per întrebare, careu de notițe și sumar la final.
- **Caută/Browse**: filtrare după categorie, dificultate, tag, text liber și stare
  (nou/de revizuit/în învățare/stăpânit).
- **Progres**: grafice cu recenziile pe zi (30 de zile) și acuratețea pe categorie, plus
  cele mai slabe categorii și o serie de zile consecutive de studiu ("streak").
- **Întrebările mele**: adaugă, editează și șterge propriile întrebări, cu editor
  Markdown (preview inclus).
- **Export / Import JSON**: salvează-ți tot progresul într-un fișier și restaurează-l
  oricând; cheia API (dacă ai activat feedback-ul AI) nu e inclusă niciodată în export.
- **Feedback AI (opțional, dezactivat implicit)**: dacă introduci propria cheie API
  (Anthropic sau OpenAI), poți cere un feedback scurt la răspunsul tău din interviul
  simulat. Cheia stă doar local, în browser-ul tău, și e trimisă direct către
  furnizorul ales — niciodată altundeva.
- **Temă deschisă/întunecată/sistem**, fundal cu motive AI desenate (cip, rețea
  neuronală, scânteie, cifre binare), și un mic robot 3D (three.js, cu fallback SVG
  dacă WebGL nu e disponibil).

## Rulare locală

```bash
npm install
npm run dev
```

Deschide `http://localhost:5173`.

Alte comenzi utile:

```bash
npm run build   # build de producție (tsc + vite build)
npm run lint    # ESLint
npm run test    # Vitest (teste unitare pe logica de bază)
npm run preview # rulează build-ul de producție local
```

## Cum adaugi întrebări noi

### Din aplicație
Mergi la **Întrebările mele → + Adaugă întrebare**. Completează textul întrebării,
categoria, dificultatea, tag-uri (separate prin virgulă) și răspunsul model în
Markdown (poți previzualiza înainte de salvare). Întrebările adăugate astfel apar
alături de cele 59 predefinite, în toate modurile (flashcard, căutare, interviu
simulat).

### Direct în codul sursă (întrebări "seed")
Întrebările predefinite sunt în [`src/data/questions.java.json`](src/data/questions.java.json),
validate de tipul [`Question`](src/data/types.ts). Fiecare intrare:

```ts
{
  id: string,                 // unic, ex: "sql-4"
  text: string,                // enunțul întrebării
  category: Category,           // una din categoriile de mai jos
  difficulty: 'easy' | 'medium' | 'hard',
  tags: string[],
  answerMd: string,             // răspunsul model, în Markdown (GFM: tabele, cod ```lang)
  interviewerNote?: string,     // opțional: ce urmărește intervievatorul
  followUps?: string[],         // opțional: întrebări de adâncire
}
```

Categoriile disponibile (vezi `CATEGORY_LABELS` în `src/data/types.ts`): `oop`,
`collections`, `java8`, `design-patterns`, `maven`, `spring`, `sql`, `jpa-hibernate`,
`rest-api`, `testing`, `tools`, `cloud-docker`, `angular`, `ai-python`,
`clean-code-solid`.

## Formatul de export/import

`Setări → Exportă datele (JSON)` produce un fișier cu această formă (versiune de
schemă `1`, vezi `src/lib/storage.ts`):

```ts
{
  schemaVersion: 1,
  exportedAt: string,          // ISO date
  customQuestions: Question[], // întrebările tale, nu și cele seed
  progress: Record<string, QuestionProgress>, // scheduling SM-2 + notițe, per întrebare
  reviewLog: ReviewLogEntry[], // istoricul recenziilor (pentru grafice/streak)
  settings: AppSettings,       // aiApiKey e golit la export
}
```

La import, fișierul e validat integral (`validateImport`) — orice eroare de schemă e
raportată clar, în română, înainte să se schimbe ceva în aplicație.

## Arhitectură, pe scurt

- **React + TypeScript + Vite**, stare globală cu **Zustand** (`persist` în
  `localStorage`, cheia `interviewprep-store`), rutare cu `react-router-dom`
  (`HashRouter`, potrivit pentru o aplicație statică fără server).
- Logica de bază e separată de UI și e **pur funcțională + testată**: programatorul
  de repetiție (`src/lib/scheduler.ts`, o variantă simplificată de SM-2 — vezi
  comentariul din cod pentru devierile de la algoritmul clasic), filtrarea
  întrebărilor (`src/lib/filter.ts`), construirea/sumarul interviului simulat
  (`src/lib/mockSession.ts`) și validarea exportului/importului
  (`src/lib/storage.ts`). Acestea au teste Vitest în fișierele `*.test.ts` alăturate.
  Statisticile de pe Progres (`src/pages/Dashboard.tsx`) consumă aceleași date din
  store, nu o sursă separată.
- **Feedback AI** (`src/lib/aiFeedback.ts`) face un `fetch` direct din browser către
  API-ul Anthropic sau OpenAI, cu timeout explicit; dacă furnizorul respectiv
  blochează cererile cross-origin din browser (CORS), eroarea e afișată clar în UI.
- **Robotul 3D** (`src/components/RobotMascot.tsx`) e portat din proiectul-soră
  `Talantul-in-negot/romana` (`helper.js`, funcția `makeBot`), recreat cu pachetul
  `three` (nu CDN) și recolorat în paleta verde-mentă a aplicației; dacă WebGL nu
  poate fi inițializat, se afișează automat un fallback SVG static.
