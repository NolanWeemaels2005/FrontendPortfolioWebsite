import { useLayoutEffect, useRef, type HTMLAttributes } from "react";
import "../styles/site-motion.css";

/** Scroll-controlled opening without changing the section's layout or scroll height. */
export function OpeningSection({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    // Touch browsers render this as a plain section, avoiding clipped layer seams.
    if (window.matchMedia("(any-pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;
    const draw = () => {
      frame = 0;
      if (reduced.matches) { node.style.removeProperty("clip-path"); node.style.setProperty("--opening-title-x", "0px"); return; }
      const p = Math.max(0, Math.min(1, (window.innerHeight - node.getBoundingClientRect().top) / (window.innerHeight * .65)));
      node.style.setProperty("--opening-title-x", `${(1 - p) * 90}px`);
      node.style.clipPath = `inset(0 ${(1 - p) * 7}% round ${(1 - p) * 90}px 0 ${(1 - p) * 90}px 0)`;
    };
    const schedule = () => { if (visible && !frame) frame = requestAnimationFrame(draw); };
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule(); });
    observer.observe(node);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", draw);
    draw();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", draw);
    };
  }, []);
  return <div ref={ref} className={`opening-section ${className}`} {...props} />;
}
