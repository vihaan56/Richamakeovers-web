import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';
import { ArticleContext, BlogContext } from './lib/articleContext';

const article = JSON.parse(document.getElementById('initial-article')?.textContent || 'null');
const blog = JSON.parse(document.getElementById('initial-blog')?.textContent || 'null');

const rootEl = document.getElementById('root');
const appTree = (
  <StrictMode>
    <BrowserRouter>
      <ArticleContext.Provider value={article}>
        <BlogContext.Provider value={blog}>
          <App />
        </BlogContext.Provider>
      </ArticleContext.Provider>
    </BrowserRouter>
  </StrictMode>
);

if (rootEl.hasChildNodes() && !rootEl.innerHTML.includes('<!--SSR_OUTLET-->')) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
