import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';
import { ArticleContext } from './lib/articleContext';

const article = JSON.parse(document.getElementById('initial-article')?.textContent || 'null');

const rootEl = document.getElementById('root');
const appTree = (
  <StrictMode>
    <BrowserRouter>
      <ArticleContext.Provider value={article}>
        <App />
      </ArticleContext.Provider>
    </BrowserRouter>
  </StrictMode>
);

if (rootEl.hasChildNodes() && !rootEl.innerHTML.includes('<!--SSR_OUTLET-->')) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
