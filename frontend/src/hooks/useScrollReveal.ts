import { useEffect } from 'react';

const SELECTOR = ".reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-down, .reveal-scale";

export function useScrollReveal(deps: any[] = []) {
  useEffect(() => {
    const reveals = document.querySelectorAll(SELECTOR);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, deps);
}
