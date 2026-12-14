import { useLayoutEffect, type RefObject } from "react";
import "../styles/site-motion.css";

/** Enhance visible cards without hiding content while observers or images load. */
export function usePortfolioMotion(rootRef: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = new Map<HTMLElement, { visible: boolean; done: boolean; image: HTMLImageElement | null; load: () => void }>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const state = cards.get(entry.target as HTMLElement);
        if (!state) return;
        state.visible = entry.isIntersecting;
        if (!state.visible) {
          state.done = false;
          entry.target.classList.remove("portfolio-motion-enter");
        } else {
          state.load();
        }
      });
    }, { threshold: 0 });
    const scan = () => {
      for (const [card, state] of cards) {
        if (!root.contains(card)) {
          observer.unobserve(card);
          state.image?.removeEventListener("load", state.load);
          state.image?.removeEventListener("error", state.load);
          cards.delete(card);
        }
      }
      root.querySelectorAll<HTMLElement>(".hall-tile, .project-card").forEach(card => {
        if (cards.has(card)) return;
        const image = card.querySelector<HTMLImageElement>(".hall-tile__image, .project-card__logo");
        const state = { visible: false, done: false, image, load: () => {} };
        state.load = () => {
          if (state.done || !state.visible || (image && (!image.getAttribute("src") || !image.complete))) return;
          state.done = true;
          if (!reduced.matches && (!image || image.naturalWidth > 0) && !card.contains(document.activeElement)) {
            card.classList.add("portfolio-motion-enter");
          }
        };
        cards.set(card, state);
        image?.addEventListener("load", state.load);
        image?.addEventListener("error", state.load);
        observer.observe(card);
      });
    };
    const stopMotion = () => {
      if (reduced.matches) cards.forEach((_, card) => card.classList.remove("portfolio-motion-enter"));
    };
    const onFocus = (event: FocusEvent) => {
      const card = (event.target as HTMLElement).closest<HTMLElement>(".hall-tile, .project-card");
      if (!card) return;
      card.classList.remove("portfolio-motion-enter");
      const state = cards.get(card);
      if (state) state.done = true;
    };
    const mutation = new MutationObserver(scan);
    mutation.observe(root, { childList: true, subtree: true });
    reduced.addEventListener("change", stopMotion);
    root.addEventListener("focusin", onFocus);
    scan();
    return () => {
      mutation.disconnect();
      observer.disconnect();
      reduced.removeEventListener("change", stopMotion);
      root.removeEventListener("focusin", onFocus);
      cards.forEach((state, card) => {
        state.image?.removeEventListener("load", state.load);
        state.image?.removeEventListener("error", state.load);
        card.classList.remove("portfolio-motion-enter");
      });
    };
  }, [rootRef]);
}
