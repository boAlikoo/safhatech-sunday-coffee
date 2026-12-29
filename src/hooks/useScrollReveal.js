import { useEffect } from 'react';

/**
 * Fades elements with the `sc-reveal` class in as they scroll into view.
 *
 * Progressive enhancement: the hidden starting state only applies after this
 * hook adds `sc-motion` to <html>. Without JavaScript, without
 * IntersectionObserver, or with "reduce motion" turned on, everything is
 * simply visible.
 *
 * `refreshKey` should change whenever the rendered products change
 * (category, search, language) so new elements are observed too.
 */
export function useScrollReveal(refreshKey) {
  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return undefined;

    document.documentElement.classList.add('sc-motion');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
    );

    document
      .querySelectorAll('.sc-reveal:not(.is-visible)')
      .forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [refreshKey]);
}
