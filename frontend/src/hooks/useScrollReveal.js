import { useEffect } from 'react';

// Surfaces that fade/slide up as they scroll into view
const SELECTOR = [
  '.MuiCard-root',
  '.MuiPaper-elevation:not(.MuiDrawer-paper):not(.MuiAppBar-root):not(.MuiAlert-root):not(.MuiSnackbarContent-root)',
  '.MuiPaper-outlined',
].join(',');

const STAGGER_MS = 70;
const MAX_DELAY_MS = 420;

/**
 * Global scroll-reveal: watches the routed view for MUI cards/papers and
 * animates each one in the first time it enters the viewport.
 * Uses data attributes (not className) so React re-renders never fight it;
 * if anything goes wrong the worst case is an element that simply shows.
 */
const useScrollReveal = (scopeSelector = '.route-view') => {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        let i = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.style.setProperty('--reveal-delay', `${Math.min(i * STAGGER_MS, MAX_DELAY_MS)}ms`);
          el.dataset.reveal = 'in';
          io.unobserve(el);
          i += 1;
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    const register = (el) => {
      if (el.dataset.reveal || el.classList.contains('fade-up')) return;
      if (el.closest('.MuiDrawer-root, .MuiPopover-root, .MuiDialog-root')) return;
      // Nested surfaces ride along with their already-animated parent
      if (el.parentElement?.closest('[data-reveal]')) return;
      if (getComputedStyle(el).position === 'fixed') return;
      el.dataset.reveal = 'pending';
      io.observe(el);
    };

    const scan = (node) => {
      if (!(node instanceof Element)) return;
      if (!node.closest(scopeSelector)) {
        node.querySelectorAll(scopeSelector).forEach((scope) => scope.querySelectorAll(SELECTOR).forEach(register));
        return;
      }
      if (node.matches(SELECTOR)) register(node);
      node.querySelectorAll(SELECTOR).forEach(register);
    };

    scan(document.body);
    const mo = new MutationObserver((mutations) => {
      mutations.forEach((m) => m.addedNodes.forEach(scan));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [scopeSelector]);
};

export default useScrollReveal;
