import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Jumps to the top as soon as the route changes (query changes keep scroll). */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
