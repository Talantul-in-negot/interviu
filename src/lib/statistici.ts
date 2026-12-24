// Jurnalul de răspunsuri al aplicației, în statisticile comune (shared/statistici.v1.js).
// Dacă scriptul comun nu e încărcat, nu se întâmplă nimic.
interface Eveniment { e?: string; s?: string; ok: boolean; q?: string; c?: string; a?: string }
interface Statistici {
  log(app: string, ev: Eveniment): void;
  start(cfg: { app: string; eticheta?: string }): void;
}
const APP = 'interviu';
const ETICHETA = 'Interviu';
const comun = (): Statistici | undefined => (window as unknown as { Statistici?: Statistici }).Statistici;

/** Răspunsurile la întrebările robotului (playerul comun) se scriu singure; flashcardurile trec prin `statRaspuns`. */
export function statPornire(): void {
  try { comun()?.start({ app: APP, eticheta: ETICHETA }); } catch { /* statisticile sunt opționale */ }
}

export function statRaspuns(ev: Eveniment): void {
  try { comun()?.log(APP, { e: ETICHETA, ...ev }); } catch { /* statisticile sunt opționale */ }
}

/** Realizare: robotul sare și se învârte (evenimentul e ascultat de robotul comun). */
export function bucurie() {
  try { document.dispatchEvent(new CustomEvent('robotel:bucurie')) } catch { /* robotul e opțional */ }
}

