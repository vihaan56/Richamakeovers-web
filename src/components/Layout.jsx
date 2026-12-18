import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppFloat from './WhatsAppFloat';
import { EASE_LUXURY } from '../animations/variants';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const hasMounted = useRef(false);

  useEffect(() => {
    hasMounted.current = true;
  }, []);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF7F2] text-[#161412]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#161412] focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest focus:text-[#FAF7F2]"
      >
        Skip to content
      </a>
      {!isAdmin && <Navbar />}
      <main id="main-content" className="flex-1">
        {isAdmin ? (
          children
        ) : (
          <motion.div
            key={pathname}
            initial={hasMounted.current ? { opacity: 0.72, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: EASE_LUXURY }}
          >
            {children}
          </motion.div>
        )}
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppFloat />}
    </div>
  );
}
