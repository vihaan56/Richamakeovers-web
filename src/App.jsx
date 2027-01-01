import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { LazyMotion, MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import BridalPage from './pages/BridalPage';
import HomePage from './pages/HomePage';
import AdminLogin from './pages/AdminLogin';
import { usePageSeo } from './hooks/usePageSeo';

const loadAnimations = () => import('./animations/features').then((mod) => mod.default);

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
// Prerender complete HTML on the server. In the browser, request only the current route.
const pages = import.meta.env.SSR
  ? import.meta.glob('./pages/*Page.jsx', { eager: true, import: 'default' })
  : import.meta.glob(['./pages/*Page.jsx', '!./pages/HomePage.jsx', '!./pages/BridalPage.jsx']);

function page(name) {
  const component = pages[`./pages/${name}.jsx`];
  return import.meta.env.SSR ? component : lazy(component);
}

const BlogArticlePage = page('BlogArticlePage');
const BlogIndexPage = page('BlogIndexPage');
const PortfolioPage = page('PortfolioPage');
const PricesPage = page('PricesPage');
const ContactPage = page('ContactPage');
const AboutPage = page('AboutPage');
const PartyPage = page('PartyPage');
const EngagementPage = page('EngagementPage');
const HaldiSangeetPage = page('HaldiSangeetPage');

function ScrollToTop() {
  const { pathname, state } = useLocation();
  useEffect(() => {
    if (state?.blogPagination) return;
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname, state]);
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
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (!isAdmin) return;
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
  }, [isAdmin]);

  return (
    <LazyMotion features={loadAnimations} strict>
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<p role="status" className="min-h-[60vh] p-10">Loading…</p>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/bridal-makeup-agra/" element={<BridalPage />} />
            <Route path="/party-makeup-agra/" element={<PartyPage />} />
            <Route path="/engagement-makeup-agra/" element={<EngagementPage />} />
            <Route path="/haldi-sangeet-makeup-agra/" element={<HaldiSangeetPage />} />
            <Route path="/about/" element={<AboutPage />} />
            <Route path="/about" element={<Navigate to="/about/" replace />} />
            <Route path="/portfolio/" element={<PortfolioPage />} />
            <Route path="/portfolio" element={<Navigate to="/portfolio/" replace />} />
            <Route path="/prices/" element={<PricesPage />} />
            <Route path="/prices" element={<Navigate to="/prices/" replace />} />
            <Route path="/blog/" element={<BlogIndexPage />} />
            <Route path="/blog" element={<Navigate to="/blog/" replace />} />
            <Route path="/blog/page/:page/" element={<BlogIndexPage />} />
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
        </Suspense>
      </Layout>
    </MotionConfig>
    </LazyMotion>
  );
}
