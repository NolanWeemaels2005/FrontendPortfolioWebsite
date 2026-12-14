import { useLayoutEffect, type RefObject } from "react";

/** Reveal from the viewport edge in either direction, including tall artwork. */
export function useArtworkReveal(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const image = node.querySelector("img");
    const isDetailGallery = Boolean(node.closest(".case-gallery"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let nearby = true;
    const draw = () => {
      frame = 0;
      if (motion.matches || node.contains(document.activeElement) || !image?.complete || !image.naturalWidth) {
        node.style.removeProperty("clip-path");
        return;
      }
      const rect = node.getBoundingClientRect();
      // Give gallery images twice the scroll distance to open in either direction.
      const distance = isDetailGallery
        ? Math.min(rect.height * .6, window.innerHeight * .5)
        : Math.min(rect.height * .3, window.innerHeight * .25);
      if (distance <= 0) return;
      const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      // Start the load animation only once the image can actually be seen.
      // Eager/cached hero images may finish underneath the initial loader.
      if (visible >= Math.min(80, rect.height * .1) && !document.body.classList.contains("initial-loader-active") && !document.querySelector(".initial-loader")) {
        node.classList.add("artwork-loaded");
      }
      const progress = Math.max(0, Math.min(1, visible / distance));
      // Side insets stay visible at both viewport edges, even on very tall images.
      const inset = (1 - progress) * 7;
      node.style.clipPath = `inset(0 ${inset}%)`;
    };
    const schedule = () => { if (nearby && !frame) frame = requestAnimationFrame(draw); };
    const loaded = () => schedule();
    const loaderObserver = new MutationObserver(schedule);
    loaderObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) schedule();
    }, { rootMargin: "100px" }) : null;
    observer?.observe(node);
    image?.addEventListener("load", loaded);
    image?.addEventListener("error", draw);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    node.addEventListener("focusin", draw);
    node.addEventListener("focusout", schedule);
    motion.addEventListener("change", draw);
    if (image?.complete) loaded();
    draw();
    return () => {
      observer?.disconnect();
      loaderObserver.disconnect();
      cancelAnimationFrame(frame);
      image?.removeEventListener("load", loaded);
      image?.removeEventListener("error", draw);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      node.removeEventListener("focusin", draw);
      node.removeEventListener("focusout", schedule);
      motion.removeEventListener("change", draw);
      node.style.removeProperty("clip-path");
      node.classList.remove("artwork-loaded");
    };
  }, [ref]);
}
