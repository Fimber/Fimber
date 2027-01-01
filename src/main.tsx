import '@fontsource/syne/latin-700.css';
import '@fontsource/syne/latin-800.css';
import '@fontsource/inter-tight/latin-400.css';
import '@fontsource/inter-tight/latin-500.css';
import '@fontsource/inter-tight/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initClickTracking } from './lib/analytics';
import { loadArticle } from './lib/articleLoader';
import { parseRoute } from './lib/routes';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

initClickTracking();

// Hydrate prerendered HTML so CSS intro animations are not restarted when JS loads
function start() {
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

// An article page needs its text before hydrating, so the first render matches the prerendered HTML.
// If that download fails, the prerendered article stays readable as it is.
const route = parseRoute(window.location.pathname);
if (route.type === 'post') loadArticle(route.id).then(start, console.error);
else start();
