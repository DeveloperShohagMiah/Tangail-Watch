import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar.jsx';
import { Footer } from '@/components/layout/Footer.jsx';
import { PageTransition } from '@/components/common/PageTransition.jsx';
import { ScrollProgress } from '@/components/common/ScrollProgress.jsx';

export default function PublicLayout() {
  const location = useLocation();
  return (
    <div className="flex min-h-svh flex-col">
      <ScrollProgress />
      <Navbar />
      <main data-page-content className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
