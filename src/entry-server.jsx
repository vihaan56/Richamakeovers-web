import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { getStaticBlogSnapshot } from './lib/blogSnapshot';
import { renderHeadTags } from './seo/metadata';

import { ArticleContext } from './lib/articleContext';

export function render(url, article = null) {
  const appHtml = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <ArticleContext.Provider value={article}>
          <App />
        </ArticleContext.Provider>
      </StaticRouter>
    </StrictMode>
  );

  const headTags = renderHeadTags(url, article ? [article] : getStaticBlogSnapshot().posts);
  return { appHtml, headTags };
}
