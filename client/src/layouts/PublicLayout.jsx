import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar.jsx';
import { Footer } from '@/components/layout/Footer.jsx';
import { PageTransition } from '@/components/common/PageTransition.jsx';
import { ScrollProgress } from '@/components/common/ScrollProgress.jsx';

export default function PublicLayout() {
  const location = useLocation();
  // Capture the resolved page element. An exiting PageTransition must keep its
  // original page; a bare <Outlet /> would re-read router context mid-exit and
  // mount the incoming page inside the outgoing wrapper (double-mount).
  const outlet = useOutlet();
  return (
    <div className="flex min-h-svh flex-col">
      <ScrollProgress />
      <Navbar />
      <main data-page-content className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            {outlet}
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
