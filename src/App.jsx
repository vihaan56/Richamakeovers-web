import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import BridalPage from './pages/BridalPage';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import PortfolioPage from './pages/PortfolioPage';
import PricesPage from './pages/PricesPage';
import BlogIndexPage from './pages/BlogIndexPage';
import BlogArticlePage from './pages/BlogArticlePage';
import ContactPage from './pages/ContactPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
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

function AdminRoute({ authenticated, onLogin, children }) {
  if (authenticated === null) {
    return (
      <section className="min-h-[60vh] flex items-center justify-center bg-[#FAF7F2] px-4">
        <p className="text-xs uppercase tracking-[0.22em] text-[#8A6938]">
          Verifying studio session…
        </p>
      </section>
    );
  }
  if (!authenticated) return <AdminLogin onLogin={onLogin} />;
  return children;
}

export default function App() {
  const location = useLocation();
  const [authenticated, setAuthenticated] = useState(null);
  usePageSeo(location.pathname);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/session', {
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((json) => {
        if (active) setAuthenticated(!!json.authenticated);
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/bridal-makeup-agra/" element={<BridalPage />} />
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
          <Route
            path="/admin/"
            element={
              <AdminRoute
                authenticated={authenticated}
                onLogin={() => setAuthenticated(true)}
              >
                <AdminDashboard onLogout={() => setAuthenticated(false)} />
              </AdminRoute>
            }
          />
          <Route path="/admin" element={<Navigate to="/admin/" replace />} />
          <Route path="/admin/*" element={<Navigate to="/admin/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </MotionConfig>
  );
}
