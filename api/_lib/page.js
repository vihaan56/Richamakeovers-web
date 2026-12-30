// Fill the built template. React's image hints move ahead of the scripts and stylesheets.
export function fillTemplate(template, { appHtml, headTags }, extraHead = '') {
  const hints = appHtml.match(/<link rel="preload" as="image"[^>]*fetchPriority="high"[^>]*>/gi) || [];
  const body = hints.reduce((html, hint) => html.replace(hint, ''), appHtml);
  return template.replace(/<!--SEO_HEAD-->|<!--SSR_OUTLET-->/g, marker =>
    marker === '<!--SEO_HEAD-->' ? hints.join('\n') + headTags + extraHead : body);
}
