import { useEffect } from "react";

export function useScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      const revealElements = () => {
        document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
          element.classList.add("is-revealed");
        });
      };

      revealElements();
      const mutationObserver = new MutationObserver(revealElements);
      mutationObserver.observe(document.body, { childList: true, subtree: true });

      return () => mutationObserver.disconnect();
    }

    const observedElements = new Set<HTMLElement>();

    const observeRevealElements = () => {
      for (const element of observedElements) {
        if (!element.isConnected) {
          observer.unobserve(element);
          observedElements.delete(element);
        }
      }
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
        if (observedElements.has(element)) return;

        observedElements.add(element);
        observer.observe(element);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement;
          element.classList.toggle("is-revealed", entry.isIntersecting || element.contains(document.activeElement));
        });
      },
      { threshold: 0 },
    );

    observeRevealElements();

    const mutationObserver = new MutationObserver(observeRevealElements);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
      observedElements.clear();
    };
  }, []);
}
