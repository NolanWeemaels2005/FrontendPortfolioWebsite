import { useLayoutEffect, type RefObject } from "react";

/** One reveal surface combines image readiness, entrance timing and bidirectional scroll. */
export function useArtworkReveal(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    // Let native image loading and scrolling handle touch galleries without per-image masks.
    if (window.matchMedia("(any-pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const image = node.querySelector("img");
    const isDetailGallery = Boolean(node.closest(".case-gallery"));
    const isCaseArtwork = node.classList.contains("case-artwork");
    const duration = isCaseArtwork ? 1300 : 900;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let nearby = true;
    let disposed = false;
    let decoded = false;
    let decoding = false;
    let startedAt: number | null = null;
    node.classList.add("artwork-prepared");

    const draw = () => {
      frame = 0;
      if (motion.matches || node.querySelector(":focus-visible")) {
        node.style.removeProperty("clip-path");
        if (decoded) {
          node.classList.add("artwork-loaded");
          startedAt = performance.now() - duration;
        }
        return;
      }
      const rect = node.getBoundingClientRect();
      const distance = isDetailGallery
        ? Math.min(rect.height * .6, window.innerHeight * .5)
        : Math.min(rect.height * .3, window.innerHeight * .25);
      if (distance <= 0) return;
      const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      const visibleWidth = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0);
      const loaderVisible = document.body.classList.contains("initial-loader-active") || document.querySelector(".initial-loader");
      const now = performance.now();
      if (startedAt === null && decoded && visible >= Math.min(80, rect.height * .1) && visibleWidth > 0 && !loaderVisible) {
        startedAt = now;
      }
      const entrance = startedAt === null ? 0 : Math.min(1, (now - startedAt) / duration);
      const remaining = (1 - entrance) ** 2;
      const scrollProgress = Math.max(0, Math.min(1, visible / distance));
      // A single clip avoids competing masks and opacity resets while images decode.
      const side = Math.max((1 - scrollProgress) * 7, remaining * 18);
      node.style.clipPath = `inset(0 ${side}% ${remaining * 24}% ${side}%)`;
      // Set the initial clip before exposing the decoded pixels in the same frame.
      if (startedAt !== null) node.classList.add("artwork-loaded");
      if (startedAt !== null && entrance < 1) schedule();
    };
    const schedule = () => { if (!disposed && nearby && !frame) frame = requestAnimationFrame(draw); };
    const loaded = async () => {
      if (decoding || decoded || !image?.complete || !image.naturalWidth) return;
      decoding = true;
      try { await image.decode(); } catch { /* Display a usable image even if decode rejects. */ }
      if (disposed) return;
      decoding = false;
      if (!image.complete || !image.naturalWidth) return;
      decoded = true;
      schedule();
    };
    const failed = () => {
      node.classList.remove("artwork-prepared");
      node.style.removeProperty("clip-path");
    };
    const loaderObserver = new MutationObserver(schedule);
    loaderObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) schedule();
    }, { rootMargin: "100px" }) : null;
    observer?.observe(node);
    image?.addEventListener("load", loaded);
    image?.addEventListener("error", failed);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    node.addEventListener("focusin", schedule);
    node.addEventListener("focusout", schedule);
    motion.addEventListener("change", schedule);
    if (image?.complete) {
      if (image.naturalWidth) void loaded();
      else failed();
    }
    draw();
    return () => {
      disposed = true;
      observer?.disconnect();
      loaderObserver.disconnect();
      cancelAnimationFrame(frame);
      image?.removeEventListener("load", loaded);
      image?.removeEventListener("error", failed);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      node.removeEventListener("focusin", schedule);
      node.removeEventListener("focusout", schedule);
      motion.removeEventListener("change", schedule);
      node.style.removeProperty("clip-path");
      node.classList.remove("artwork-loaded", "artwork-prepared");
    };
  }, [ref]);
}
