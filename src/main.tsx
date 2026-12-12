import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';
import { startRobotel } from './lib/robotelInit';

document.documentElement.style.setProperty(
  '--bg-pattern-light',
  `url('${import.meta.env.BASE_URL}pattern-ai.svg')`,
);
document.documentElement.style.setProperty(
  '--bg-pattern-dark',
  `url('${import.meta.env.BASE_URL}pattern-ai-dark.svg')`,
);

startRobotel(); // robotul comun (shared/robotel.v2.js); fără el aplicația merge, doar fără asistent

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
