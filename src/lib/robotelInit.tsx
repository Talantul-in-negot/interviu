import { createRoot, type Root } from 'react-dom/client';
import { useAppStore } from '../store/useAppStore';
import { FAQS, type FaqEntry } from './assistantFaq';
import { normalizeText, searchQuestions } from './assistantSearch';
import { cut, cutMarkdown, followUp, pickSuggestions } from './assistantAnswer';
import { MarkdownAnswer } from '../components/MarkdownAnswer';
import { CATEGORY_LABELS, type Question } from '../data/types';
import { DOMAIN_OF_CATEGORY } from '../data/domains';
import { DIFFICULTY_LABEL } from '../components/Shared';
import { statPornire } from './statistici';
import { quizSets } from './robotQuiz';

/**
 * Asistentul „Întreabă-mă”: robotul comun (shared/robotel.v2.js, același ca în celelalte aplicații).
 * Motorul se ocupă de robotul 3D, fereastră, sugestii, salut și reacții; aplicația îi dă doar ce răspunde:
 * întrebările frecvente despre aplicație și căutarea în întrebări (assistantSearch).
 */

interface Motor {
  h(tag: string, attrs?: Record<string, unknown>, ...kids: unknown[]): HTMLElement;
  norm(s: string): string;
  init(cfg: Record<string, unknown>): void;
  compune(o: Record<string, unknown>): { noduri: Node[]; gasit: boolean };
  close(): void;
  react(mood: 'happy' | 'worry' | 'sad' | 'ok'): void;
}
interface Hit {
  sc: number;
  q: Question;
  term: string;
}

const CARD = 320; // câte semne din răspuns încap în cardul robotului

const motor = () => (globalThis as { Robotel?: Motor }).Robotel;
let pornit = false;
const radacini: Root[] = [];

/** Reacția robotului (la notarea unui flashcard). Fără motor nu face nimic. */
export function robotReact(mood: 'happy' | 'worry' | 'ok') {
  motor()?.react(mood);
}

/** Fereastra e deschisă? (scurtăturile de la tastatură nu trebuie să lucreze în spatele ei) */
export const robotDeschis = () => document.body.classList.contains('helper-open');

function mergi(R: Motor, cale: string) {
  R.close();
  window.location.hash = '#' + cale; // HashRouter
}

// răspunsurile model sunt markdown (cod, liste): le desenează React, într-un nod pe care îl primește motorul
function markdown(text: string): HTMLElement {
  const nod = document.createElement('div');
  nod.className = 'helper-md';
  const r = createRoot(nod);
  radacini.push(r);
  r.render(<MarkdownAnswer markdown={text} />);
  return nod;
}
function dezmonteaza() {
  radacini.splice(0).forEach((r) => setTimeout(() => r.unmount(), 0));
}

export function startRobotel(): void {
  const R = motor();
  if (!R || pornit) return;
  pornit = true;
  const intrebari = () => {
    const st = useAppStore.getState();
    return st.allQuestions().filter((q) => DOMAIN_OF_CATEGORY[q.category] === st.domain);
  };
  const { h } = R;

  const cardFaq = (f: FaqEntry) =>
    h('div', { class: 'helper-card' }, h('p', {}, h('b', {}, f.question)), h('p', {}, f.answer),
      f.goPath ? h('button', { type: 'button', class: 'btn sec', onclick: () => mergi(R, f.goPath!) }, f.goLabel ?? 'Deschide') : null);

  const cardHit = (x: Hit, mare: boolean) => {
    const q = x.q;
    if (!mare) return h('button', { type: 'button', class: 'askq', onclick: () => mergi(R, `/browse?focus=${encodeURIComponent(q.id)}`) }, q.text);
    return h('div', { class: 'helper-card' },
      h('p', { class: 'helper-kind' }, `${CATEGORY_LABELS[q.category]} · ${DIFFICULTY_LABEL[q.difficulty]}`),
      h('p', {}, h('b', {}, q.text)),
      markdown(cutMarkdown(q.answerMd, CARD)),
      h('button', { type: 'button', class: 'btn sec', onclick: () => mergi(R, `/browse?focus=${encodeURIComponent(q.id)}`) }, '📍 Du-mă la răspuns'));
  };

  const nimic = () =>
    h('div', { class: 'helper-card' },
      h('p', {}, h('b', {}, 'Nu am găsit un răspuns.')),
      h('p', {}, 'Încearcă un singur termen, de exemplu „Singleton”, „JPA” sau „SOLID”. Sau caută direct.'),
      h('button', { type: 'button', class: 'btn sec', onclick: () => mergi(R, '/browse') }, '🔎 Deschide Caută'));

  statPornire();
  R.init({
    titlu: 'Întreabă-mă',
    subtitlu: `Răspund din cele ${intrebari().length} întrebări din aplicație și te duc la locul lor.`,
    placeholder: 'Scrie întrebarea ta (ex: ce este un Singleton?)',
    nota: 'Răspunsurile vin din întrebările din aplicație. Nu e inteligență artificială.',
    salut: 'Salut! Întreabă-mă ceva din întrebările de interviu sau despre cum folosești aplicația.',
    app: 'interviu',
    teme: true, // după o întrebare: „explică mai simplu”, „dă-mi un exemplu”, „dă-mi un exercițiu”
    desen: markdown,
    pot: 'caut un răspuns în întrebările de interviu și te duc la el',
    progres: 'Din Setări poți exporta tot progresul într-un fișier și îl poți importa pe orice dispozitiv.',
    pasi: () => [{ rang: 4, text: 'Fă o rundă de flashcarduri: cele de repetat azi vin primele.', buton: 'Deschide flashcardurile', mergi: () => mergi(R, '/flashcards') }],
    seturi: () => quizSets(intrebari(), markdown).map((s) => ({ ...s, lectie: () => mergi(R, `/flashcards?cat=${encodeURIComponent(s.categorie)}`) })),
    planLectie: 'treci prin flashcarduri',
    testul: 'interviu',
    exercitii: { rich: markdown }, // întrebările au și cod: `mvn clean`
    sugestii: () => pickSuggestions(intrebari()),
    priveste: { in: '#root', nou: '.rb-question' }, // robotul se uită la fiecare întrebare nouă
    raspunde: (q: string) => {
      dezmonteaza();
      const toate = intrebari();
      const hits: Hit[] = searchQuestions(toate, q).map((x) => ({ sc: x.score, q: x.question, term: x.question.id }));
      return R.compune({
        q,
        n: normalizeText(q),
        faq: FAQS.map((f) => ({ k: f.pattern, f })),
        hits,
        tema: (x: Hit) => {
          const f = followUp(x.q.answerMd, CARD);
          return {
            nume: cut(x.q.text, 70), text: f.text, exemple: f.examples, vazute: f.shown,
            exercitiu: { buton: `🃏 Flashcarduri: ${CATEGORY_LABELS[x.q.category]}`, mergi: () => mergi(R, `/flashcards?cat=${encodeURIComponent(x.q.category)}`) },
          };
        },
        prag: 0, // întrebarea frecventă și rezultatul căutării se arată împreună, ca până acum
        same: (a: Hit, b: Hit) => a.term === b.term,
        carduri: { faq: (x: { f: FaqEntry }) => cardFaq(x.f), hit: cardHit, nimic },
        cand: () => toate.map((x) => ({ label: cut(x.text, 70), n: R.norm(x.text) })),
      });
    },
  });
}
