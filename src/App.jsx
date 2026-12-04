import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import PortfolioPage from './pages/PortfolioPage';
import PricesPage from './pages/PricesPage';
import BlogIndexPage from './pages/BlogIndexPage';
import BlogArticlePage from './pages/BlogArticlePage';
import ContactPage from './pages/ContactPage';
import { usePageSeo } from './hooks/usePageSeo';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RedirectBlogSlug() {
  const { slug } = useParams();
  return <Navigate to={`/blog/${slug}/`} replace />;
}

export default function App() {
  const location = useLocation();
  usePageSeo(location.pathname);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about/" element={<AboutPage />} />
          <Route path="/about" element={<Navigate to="/about/" replace />} />
          <Route path="/portfolio/" element={<PortfolioPage />} />
          <Route path="/portfolio" element={<Navigate to="/portfolio/" replace />} />
          <Route path="/prices/" element={<PricesPage />} />
          <Route path="/prices" element={<Navigate to="/prices/" replace />} />
          <Route path="/blog/" element={<BlogIndexPage />} />
          <Route path="/blog" element={<Navigate to="/blog/" replace />} />
          <Route path="/blog/:slug/" element={<BlogArticlePage />} />
          <Route path="/blog/:slug" element={<RedirectBlogSlug />} />
          <Route path="/contact/" element={<ContactPage />} />
          <Route path="/contact" element={<Navigate to="/contact/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </MotionConfig>
  );
}
