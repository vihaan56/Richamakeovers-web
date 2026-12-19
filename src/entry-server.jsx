import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { getStaticBlogSnapshot } from './lib/blogSnapshot';
import { renderHeadTags } from './seo/metadata';

export function render(url) {
  const appHtml = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>
  );

  const headTags = renderHeadTags(url, getStaticBlogSnapshot().posts);
  return { appHtml, headTags };
}
