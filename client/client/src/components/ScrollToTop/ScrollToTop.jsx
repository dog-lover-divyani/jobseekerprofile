import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = ({ behavior = 'smooth' }) => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    // Scroll window to top on route change
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior });
    });
  }, [pathname, search, behavior]);

  return null;
};

export default ScrollToTop;
