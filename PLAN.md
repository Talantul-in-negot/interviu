# Decizii luate (unde cerința era ambiguă sau necesita o alegere)

Acest fișier documentează alegerile făcute fără a mai întreba, conform cerinței
inițiale ("dacă o cerință e ambiguă, alege cea mai simplă variantă rezonabilă,
documenteaz-o și continuă").

- **Sursa întrebărilor**: specificația inițială sugera categorii de tip LLM/RAG/Agenți,
  dar `docs/java/aplicatia_interviu.pdf` (singurul fișier prezent în folder la început) conține un
  set real, concret, de 59 de întrebări Java/Spring/SQL/Angular/AI-Python/Clean-Code,
  fiecare cu răspuns model și, adesea, nota intervievatorului. Am tratat PDF-ul ca sursă
  de adevăr pentru *conținut* și am derivat categoriile direct din secțiunile PDF-ului,
  păstrând din specificația inițială tot ce nu ținea de conținut (stack tehnic,
  funcționalități, nivelul de calitate cerut).
- **Dificultate per întrebare**: nu era marcată explicit în PDF; am asociat-o după
  complexitatea conținutului (ex: sub-întrebările de streams Java 8 → mediu/dificil,
  întrebările definiționale → ușor/mediu).
- **Algoritm de repetiție spațiată**: am implementat o variantă simplificată de SM-2
  (4 niveluri de notare: Greu/Mediu/Bine/Ușor, mapate la un scor de calitate 0/3/4/5),
  nu algoritmul SM-2 clasic complet — e documentat explicit ca atare în comentariul de
  la începutul `src/lib/scheduler.ts`.
- **Routing**: `HashRouter` în loc de `BrowserRouter`, pentru că aplicația e un SPA
  static fără server care să rezolve rutele (potrivit și pentru găzduire simplă,
  gen GitHub Pages).
- **Grafice pe Progres**: am folosit `recharts` (bar chart) în loc de SVG desenat de
  mână — e o dependență ușoară, întreținută, și suficientă pentru cele două grafice
  cerute (recenzii/zi, acuratețe/categorie).
- **Feedback AI**: apel direct din browser către API-ul furnizorului (Anthropic sau
  OpenAI), cu cheia API introdusă de utilizator și păstrată doar local. Nu există
  backend/proxy — dacă furnizorul blochează cereri cross-origin din browser (CORS),
  eroarea e afișată clar utilizatorului; nu am construit un server doar pentru a ocoli
  asta, ca să respect cerința "fără backend".
- **Robotul 3D**: am portat *doar* logica geometriei+animației (`makeBot`/`tick` din
  `Talantul-in-negot/romana/helper.js`), nu codul aplicației de lecții românești din
  jurul ei, și am recolorat materialele din paleta albastră originală în verde-mentă,
  ca să se potrivească cu tema aplicației. Three.js e adus ca dependență npm, nu
  încărcat de pe CDN (cum era în sursă), pentru consistență cu build-ul Vite.
- **Fundalul cu motive AI**: desenat ca SVG repetabil (tiled), cu motive line-art
  (cip, rețea neuronală, scânteie, cifre binare, bulă de discuție) în același stil
  dispersat/pastelat ca imaginea de referință primită, dar cu tematică AI în loc de
  obiecte generice (ceas, bulă de săpun etc.).

## Verificare finală

- `npm run test` — toate testele (scheduler, filtrare, sesiune interviu simulat,
  export/import) trec.
- `npm run lint` — fără erori/avertismente.
- `npm run build` — build de producție reușit.
- Verificare manuală în browser: flashcard-uri (reveal/notare/scurtături tastatură),
  interviu simulat (cronometru, time-out automat, sumar), căutare/browse (filtre,
  tabel Markdown), progres (grafice cu date reale), întrebările mele (adaugă/
  previzualizează/șterge), setări (export/import JSON, reset progres), temă
  deschisă/întunecată (inclusiv antetul paginii, corectat după ce s-a observat
  culoarea neschimbată — lipsea nuanța `mint-950` din paleta Tailwind).
