import { createContext } from 'react';

// Request-local data for published articles created after the static build.
export const ArticleContext = createContext(null);
export const BlogContext = createContext(null);
