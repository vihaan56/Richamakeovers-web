export const POSTS_PER_PAGE = 9;

export function archivePath(page) {
  return page > 1 ? `/blog/page/${page}/` : '/blog/';
}

export function archiveNumber(path) {
  return Number(path.match(/^\/blog\/page\/([1-9]\d*)\/?$/)?.[1]) || 0;
}
