import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';
import { startRobotel } from './lib/robotelInit';
import { loadAllBanks, loadBank } from './data/banks';
import { useAppStore } from './store/useAppStore';

document.documentElement.style.setProperty(
  '--bg-pattern-light',
  `url('${import.meta.env.BASE_URL}pattern-ai.svg')`,
);
document.documentElement.style.setProperty(
  '--bg-pattern-dark',
  `url('${import.meta.env.BASE_URL}pattern-ai-dark.svg')`,
);

// robotul comun (shared/robotel.v2.js) pornește după întrebări, din care își ia sugestiile; fără el aplicația merge, doar fără asistent
loadBank(useAppStore.getState().domain).catch(() => {}).finally(startRobotel);

// restul vine când pagina e liniștită, ca celelalte domenii să se deschidă imediat și să meargă și fără internet
if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) {
  const rest = () => setTimeout(() => void loadAllBanks().then(() => import('./pages/Dashboard')).catch(() => {}), 4000);
  if (document.readyState === 'complete') rest();
  else window.addEventListener('load', rest, { once: true });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
