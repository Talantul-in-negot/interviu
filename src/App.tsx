import { lazy } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoadError } from './components/LoadError';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Flashcards } from './pages/Flashcards';
import { Browse } from './pages/Browse';
import { MockInterview } from './pages/MockInterview';
import { MyQuestions } from './pages/MyQuestions';
import { Settings } from './pages/Settings';

// the charts library is a quarter of the app and only this page draws charts
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard }), () => ({ default: LoadError })));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="flashcards" element={<Flashcards />} />
          <Route path="browse" element={<Browse />} />
          <Route path="mock" element={<MockInterview />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="my-questions" element={<MyQuestions />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
